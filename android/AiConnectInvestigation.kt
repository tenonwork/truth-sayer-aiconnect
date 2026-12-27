package com.truthsayer.acquisition

import android.app.Activity
import android.app.AlertDialog
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.PersistableBundle
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.Executors

/** Optional export only. This code has no database write or research-provider path. */
internal object AiConnectEvidence {
    private fun citation(row: AssessmentCitation): JSONObject = JSONObject()
        .put("url", row.sourceUrl).put("excerpt", row.excerpt).put("provider", row.provider)
        .put("document_id", row.documentId).put("observation_id", row.observationId ?: JSONObject.NULL)

    fun bundle(input: AssessmentInput, rows: List<FactualAssessment>, candidateIds: Set<String>): JSONObject {
        val candidates = input.candidates.filter { it.source.id in candidateIds }
        require(candidates.isNotEmpty() && candidates.map { it.source.id }.toSet() == candidateIds)
        require(candidates.size <= 40) { "Select at most 40 claims." }
        candidates.forEach { candidate ->
            require(candidate.targets.size <= 80 && candidate.targets.map { it.id }.distinct().size == candidate.targets.size) {
                "Selected claim targets are duplicated or exceed the supported limit."
            }
        }
        return JSONObject().put("version", 1).put("finding_id", input.topic.captureId)
            .put("topic", JSONObject().put("id", input.topic.topicId).put("title", input.topic.title))
            .put("claims", JSONArray(candidates.map { candidate ->
                val matched = candidate.targets.mapNotNull { target ->
                    rows.firstOrNull { row ->
                        row.captureId == input.topic.captureId && row.topicId == input.topic.topicId &&
                            row.candidateId == candidate.source.id && row.propositionId == target.id &&
                            row.originalQuote == candidate.source.quote && row.assessedQuote == target.quote
                    }
                }
                JSONObject().put("id", candidate.source.id).put("quote", candidate.source.quote)
                    .put("targets", JSONArray(candidate.targets.map { target ->
                        JSONObject().put("id", target.id ?: JSONObject.NULL)
                            .put("quote", target.quote).put("status", target.status)
                    }))
                    .put("assessments", JSONArray(matched.map { row ->
                        JSONObject().put("proposition_id", row.propositionId ?: JSONObject.NULL)
                            .put("original_quote", row.originalQuote).put("assessed_quote", row.assessedQuote)
                            .put("outcome", row.outcome.wire).put("explanation", row.explanation)
                            .put("limitations", JSONArray(row.limitations))
                            .put("search_provider_excerpts_only", row.excerptOnly)
                            .put("supporting", JSONArray(row.supporting.map(::citation)))
                            .put("contradicting", JSONArray(row.contradicting.map(::citation)))
                            .also { assessment ->
                            // Preserve source attribution only where saved metadata matches the citation.
                            listOf("supporting", "contradicting").forEach { role ->
                                val citations = assessment.getJSONArray(role)
                                repeat(citations.length()) { index ->
                                    val citation = citations.getJSONObject(index)
                                    val document = input.documents.firstOrNull {
                                        it.evidence.source.key == (if (role == "supporting") row.supporting[index] else row.contradicting[index]).sourceKey
                                    }
                                    val observations = document?.let { objects(JSONArray(it.evidence.source.observations)) }.orEmpty()
                                    val observation = observations.firstOrNull {
                                        it.optString("url") == citation.optString("url") &&
                                            it.optString("provider") == citation.optString("provider") &&
                                            it.optString("excerpt") == citation.optString("excerpt")
                                    }
                                    listOf("title", "publisher", "author").forEach { field ->
                                        (observation?.opt(field) as? String)?.takeIf { it.isNotBlank() }
                                            ?.let { citation.put(field, it) }
                                    }
                                }
                            }
                        }
                    }))
            }))
    }
}

internal class AiConnectInvestigation(private val activity: Activity) {
    private val prefs = activity.getSharedPreferences("aiconnect", Context.MODE_PRIVATE)

    fun open(saved: Transcript, topicId: String, candidateIds: Set<String>) {
        executor.execute {
            val result = runCatching {
                TranscriptStore(activity.applicationContext).use { store ->
                    val input = store.getAssessmentInput(saved.video, topicId, candidateIds)
                    val rows = AnalysisCoverage.read(activity.applicationContext, store, saved.video).latest
                    AiConnectEvidence.bundle(input, rows, candidateIds).toString(2).also {
                        require(it.toByteArray(Charsets.UTF_8).size <= 256 * 1024)
                    }
                }
            }
            activity.runOnUiThread {
                if (activity.isFinishing || activity.isDestroyed) return@runOnUiThread
                result.fold(::consent) {
                    AlertDialog.Builder(activity).setTitle("AI Connect unavailable")
                        .setMessage("Selected evidence could not be exported or exceeds 256 KiB. Select one claim. Your saved findings remain available.")
                        .setPositiveButton("Close", null).show()
                }
            }
        }
    }

    private fun consent(bundle: String) {
        val layout = LinearLayout(activity).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(28, 12, 28, 12)
        }
        layout.addView(TextView(activity).apply {
            text = "Review this selection before sharing. Only selected claims, their propositions, saved assessments and citations are copied. " +
                "The full transcript and credentials are excluded.\n\n" +
                "Paste the bundle into the investigation page. Your connected AI provider receives it when you ask a question. " +
                "AI interpretation cannot change your saved verdict and is not independent confirmation.\n\n" +
                "The clipboard may be accessible to your keyboard and permitted apps. Clear it after importing. " +
                "Cancel leaves your finding untouched. Internet and a supported browser/account are needed for chat."
        })
        val address = EditText(activity).apply {
            setSingleLine(true)
            inputType = android.text.InputType.TYPE_CLASS_TEXT or android.text.InputType.TYPE_TEXT_VARIATION_URI
            setText(prefs.getString("url", DEFAULT_URL))
            contentDescription = "AI Connect investigation page URL"
        }
        layout.addView(address)
        layout.addView(TextView(activity).apply {
            text = bundle
            textSize = 12f
            setTextIsSelectable(true)
        })
        val dialog = AlertDialog.Builder(activity).setTitle("Investigate with AI Connect")
            .setView(ScrollView(activity).apply { addView(layout) })
            .setNegativeButton("Cancel", null).setPositiveButton("Copy & open browser", null).create()
        dialog.setOnShowListener {
            dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                val raw = address.text.toString().trim()
                val uri = runCatching { Uri.parse(raw) }.getOrNull()
                val safe = uri != null && !uri.host.isNullOrBlank() && uri.userInfo == null &&
                    uri.query == null && uri.fragment == null &&
                    (uri.scheme == "https" || (uri.scheme == "http" && uri.host in setOf("localhost", "127.0.0.1")))
                if (!safe) { address.error = "Use an HTTPS page without query, fragment or credentials."; return@setOnClickListener }
                try {
                    val clip = ClipData.newPlainText("Truth Sayer selected evidence", bundle)
                    if (Build.VERSION.SDK_INT >= 24) clip.description.extras = PersistableBundle().apply {
                        putBoolean("android.content.extra.IS_SENSITIVE", true)
                    }
                    val clipboard = activity.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                    clipboard.setPrimaryClip(clip)
                    activity.startActivity(Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE))
                    prefs.edit().putString("url", raw).apply()
                    dialog.dismiss()
                } catch (_: Exception) {
                    address.error = "Browser unavailable. Evidence was copied; open a supported browser and paste it manually."
                }
            }
        }
        dialog.show()
    }

    companion object {
        const val DEFAULT_URL = "https://tenonwork.github.io/truth-sayer-aiconnect/"
        private val executor = Executors.newSingleThreadExecutor()
    }
}
