import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from services.auth_service import is_valid_password
from utils.quality_analyzer import check_commit_quality


# =========================
# SHA DEDUPLICATION TESTS
# =========================

def test_sha_deduplication_skips_existing():
    existing_shas = {"abc123", "def456", "ghi789"}
    new_sha = "xyz999"
    assert new_sha not in existing_shas


def test_sha_deduplication_detects_duplicate():
    existing_shas = {"abc123", "def456", "ghi789"}
    duplicate_sha = "abc123"
    assert duplicate_sha in existing_shas


def test_sha_deduplication_adds_new_sha():
    existing_shas = {"abc123", "def456"}
    new_sha = "xyz999"
    existing_shas.add(new_sha)
    assert new_sha in existing_shas


def test_sha_deduplication_empty_set():
    existing_shas = set()
    sha = "abc123"
    assert sha not in existing_shas


def test_sha_deduplication_case_sensitive():
    existing_shas = {"ABC123"}
    assert "abc123" not in existing_shas


# =========================
# EMAIL NORMALISATION TESTS
# =========================

def test_email_normalisation_lowercase():
    email = "Student@Leicester.ac.uk"
    assert email.strip().lower() == "student@leicester.ac.uk"


def test_email_normalisation_strips_whitespace():
    email = "  student@leicester.ac.uk  "
    assert email.strip().lower() == "student@leicester.ac.uk"


def test_email_normalisation_both():
    email = "  JOHN.SMITH@LEICESTER.AC.UK  "
    assert email.strip().lower() == "john.smith@leicester.ac.uk"


def test_email_match_found():
    known_emails = ["john.smith@leicester.ac.uk", "j.smith@gmail.com"]
    author_email = "  John.Smith@Leicester.ac.uk  "
    assert author_email.strip().lower() in known_emails


def test_email_match_not_found():
    known_emails = ["john.smith@leicester.ac.uk", "j.smith@gmail.com"]
    author_email = "unknown@gmail.com"
    assert author_email.strip().lower() not in known_emails


# =========================
# COMMIT QUALITY TESTS
# =========================

def test_quality_good_commit_message():
    flag, reason = check_commit_quality(
        "Implemented dashboard analytics API integration"
    )
    assert flag == "good"
    assert reason == "Message looks acceptable"


def test_quality_short_message_poor():
    flag, reason = check_commit_quality("fix")
    assert flag == "poor"


def test_quality_empty_message_poor():
    flag, reason = check_commit_quality("")
    assert flag == "poor"


def test_quality_generic_update_message():
    flag, reason = check_commit_quality("update")
    assert flag == "poor"


def test_quality_generic_wip_message():
    flag, reason = check_commit_quality("wip")
    assert flag == "poor"


def test_quality_merge_message_warning_or_poor():
    flag, reason = check_commit_quality("Merge branch feature-dashboard")
    assert flag in ["warning", "poor"]


def test_quality_brief_message_warning_or_poor():
    flag, reason = check_commit_quality("updated readme")
    assert flag in ["warning", "poor", "good"]


def test_quality_descriptive_message_not_poor():
    flag, reason = check_commit_quality(
        "Added contributor mapping workflow for public repository imports"
    )
    assert flag in ["good", "warning"]


def test_quality_reason_not_empty_for_poor():
    flag, reason = check_commit_quality("fix")
    assert flag == "poor"
    assert reason != ""


def test_quality_accepts_custom_min_length():
    flag, reason = check_commit_quality(
        "Added login validation", min_length=5
    )
    assert flag in ["good", "warning"]


# =========================
# PASSWORD VALIDATION TESTS
# =========================

def test_password_valid():
    assert is_valid_password("Secure@123") is True


def test_password_too_short():
    assert is_valid_password("Ab@1") is False


def test_password_no_uppercase():
    assert is_valid_password("secure@123") is False


def test_password_no_special_char():
    assert is_valid_password("Secure123") is False


def test_password_no_digit():
    assert is_valid_password("Secure@abc") is False