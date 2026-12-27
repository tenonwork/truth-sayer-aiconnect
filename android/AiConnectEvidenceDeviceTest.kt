package com.truthsayer.acquisition

import org.junit.Assert.*
import org.junit.Test

/** Uses only synthetic inputs; never changes the user's findings database. */
class AiConnectEvidenceDeviceTest {
    @Test fun separatesPropositionsAndNeverCopiesUnrelatedRows() {
        val quote = "Uranus is tilted and an impact caused it."
        val candidate = AssessmentCandidate(ResearchCandidate("C1", "fact", quote), listOf(
            AssessmentTarget("P1", "Uranus is tilted.", "resolved"),
            AssessmentTarget("P2", "An impact caused it.", "resolved")
        ))
        val other = AssessmentCandidate(ResearchCandidate("C2", "fact", "Private unrelated quote"),
            listOf(AssessmentTarget("P3", "Private unrelated quote", "resolved")))
        val input = AssessmentInput(ResearchTopic("VA-01-0018", "T1", "Uranus", "private context", emptyList()),
            listOf(candidate, other), emptyList(), emptyList())
        val row = FactualAssessment("VA-01-0018", "T1", "C1", "P1", quote, "Uranus is tilted.",
            FactualOutcome.SUPPORTED, "Saved orientation assessment.", emptyList(), emptyList(),
            listOf("Does not establish the impact proposition."), true)
        val whole = row.copy(propositionId = null, assessedQuote = quote,
            outcome = FactualOutcome.INSUFFICIENT_EVIDENCE)
        val stale = row.copy(propositionId = "P2", assessedQuote = "Old different quote.")
        val exported = AiConnectEvidence.bundle(input, listOf(row, whole, stale,
            row.copy(topicId = "T2")), setOf("C1"))
        val claim = exported.getJSONArray("claims").getJSONObject(0)
        assertEquals(1, exported.getJSONArray("claims").length())
        assertEquals(3, claim.getJSONArray("targets").length())
        assertEquals(2, claim.getJSONArray("assessments").length())
        val rows = objects(claim.getJSONArray("assessments"))
        assertFalse(rows.any { it.optString("proposition_id") == "P2" })
        assertEquals("supported", rows.single { it.optString("proposition_id") == "P1" }.getString("outcome"))
        assertEquals("insufficient_evidence", rows.single { it.isNull("proposition_id") }.getString("outcome"))
        assertFalse(exported.toString().contains("Private unrelated"))
        assertFalse(exported.toString().contains("private context"))
        assertFalse(exported.has("transcript"))
        assertEquals(FactualOutcome.SUPPORTED, row.outcome)
        assertEquals(setOf("version", "finding_id", "topic", "claims"), exported.keys().asSequence().toSet())
        assertEquals(setOf("proposition_id", "original_quote", "assessed_quote", "outcome", "explanation",
            "limitations", "search_provider_excerpts_only", "supporting", "contradicting"),
            rows.first().keys().asSequence().toSet())
        val context = androidx.test.platform.app.InstrumentationRegistry.getInstrumentation().targetContext
        java.io.File(context.cacheDir, "aiconnect-synthetic-contract.json").writeText(exported.toString())
    }

    @Test fun optedInRealSelectionRemainsReadOnly() {
        val instrumentation = androidx.test.platform.app.InstrumentationRegistry.getInstrumentation()
        org.junit.Assume.assumeTrue(
            androidx.test.platform.app.InstrumentationRegistry.getArguments().getString("approvedUranus") == "true")
        val context = instrumentation.targetContext
        val db = context.getDatabasePath("transcripts.db")
        fun hash() = java.security.MessageDigest.getInstance("SHA-256").digest(db.readBytes()).toList()
        val before = hash()
        TranscriptStore(context).use { store ->
            val video = store.readableDatabase.rawQuery(
                "SELECT video_id,video_bytes FROM transcript WHERE capture_id=?", arrayOf("VA-01-0018")
            ).use { cursor ->
                check(cursor.moveToFirst()) { "Approved saved finding is unavailable." }
                SavedVideo("VA-01-0018", cursor.getString(0), cursor.getLong(1))
            }
            val saved = requireNotNull(store.get(video))
            val input = store.getAssessmentInput(saved.video, "T1", setOf("C1"))
            val rows = AnalysisCoverage.read(context, store, saved.video).latest
            val exported = AiConnectEvidence.bundle(input, rows, setOf("C1"))
            assertEquals("C1", exported.getJSONArray("claims").getJSONObject(0).getString("id"))
            assertEquals(1, exported.getJSONArray("claims").length())
            assertFalse(exported.has("transcript"))
            assertFalse(exported.has("credentials"))
            java.io.File(context.cacheDir, "aiconnect-approved-selection.json").writeText(exported.toString())
        }
        assertEquals(before, hash())
    }

    @Test fun rejectsEmptyOrUnknownSelection() {
        val input = AssessmentInput(ResearchTopic("F", "T", "Topic", "", emptyList()),
            emptyList(), emptyList(), emptyList())
        for (ids in listOf(emptySet(), setOf("unknown"))) {
            assertTrue(runCatching { AiConnectEvidence.bundle(input, emptyList(), ids) }.isFailure)
        }
    }
}
