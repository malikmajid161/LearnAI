"""Verify narration staging checks without loading a voice model. Owner: Majid."""

import hashlib
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

SPEC = importlib.util.spec_from_file_location(
    "voice_inventory", Path(__file__).parents[1] / "scripts/voice_inventory.py"
)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class VoiceInventoryTest(unittest.TestCase):
    def test_complete_missing_corrupt_and_stale_sources(self):
        """A complete journal cannot hide missing bytes, changed audio or changed text."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            lesson, staging = root / "lesson", root / "staging"
            (lesson / "voice").mkdir(parents=True)
            staging.mkdir()
            source = {"clips": [{"id": "1.1.1", "text": "ایک مثال"}]}
            (lesson / "voice/ur-speech.json").write_text(
                json.dumps(source), encoding="utf-8"
            )
            (lesson / "voice/manifest.json").write_text(
                json.dumps({"clips": [{"id": "1.1.1", "speaker": "teacher"}]}),
                encoding="utf-8",
            )
            candidate = {
                "text": "ایک مثال", "speaker": "teacher", "language": "ur",
                "model": "k2-fsa/OmniVoice",
                "backend_revision": "3fc979d1cd72492cd679c5ac2611e0d7ac047ba1",
                "pace": 1.12, "path": "audio/ur/1.1.1.mp3",
                "reference_sha256": MODULE.REFERENCES["teacher"],
                "voice": "omnivoice-teacher-fd3dec7f557d",
                "audio_sha256": hashlib.sha256(b"test-audio").hexdigest(),
            }
            journal = staging / "progress.json"
            journal.write_text(json.dumps({"1.1.1": candidate}), encoding="utf-8")
            self.assertEqual(MODULE.inventory(lesson, staging)["missing"], ["1.1.1"])
            audio = staging / "1.1.1.mp3"
            audio.write_bytes(b"test-audio")
            self.assertTrue(MODULE.inventory(lesson, staging)["complete"])
            audio.write_bytes(b"modified")
            self.assertEqual(MODULE.inventory(lesson, staging)["invalid"][0]["checks"], ["hash"])
            audio.write_bytes(b"test-audio")
            candidate["text"] = "پرانا متن"
            journal.write_text(json.dumps({"1.1.1": candidate}), encoding="utf-8")
            self.assertEqual(MODULE.inventory(lesson, staging)["invalid"][0]["checks"], ["text"])
            self.assertFalse(MODULE.inventory(lesson, staging)["runtime_audio_changed"])


if __name__ == "__main__":
    unittest.main()
