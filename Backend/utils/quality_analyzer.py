def check_commit_quality(message, min_length=12, banned_words=None):
    if banned_words is None:
        banned_words = [
            "wip", "fix", "fixed", "bug", "test", "tests", "update", "updated", "updates","change", "changes", "misc", "init", "initial", "merge",
        ]

    if not message or not message.strip():
        return "poor", "Empty commit message"

    msg = message.strip().lower()
    clean_msg = " ".join(msg.split())
    words = clean_msg.split()

    generic_words = set(word.lower() for word in banned_words)
    reasons = []

    if len(clean_msg) < min_length:
        return "poor", "Insufficient commit detail"

    if clean_msg in generic_words:
        return "poor", "Generic commit message with limited evidence of work"

    if clean_msg.startswith("merge"):
        reasons.append("Merge commit provides limited individual contribution evidence")

    generic_count = sum(1 for word in words if word in generic_words)

    if len(words) <= 3:
        reasons.append("Commit message is brief and may lack context")

    if words and generic_count / len(words) >= 0.4:
        reasons.append("Commit message contains generic wording")

    if "readme" in clean_msg and len(words) <= 4:
        reasons.append("Documentation-only update with limited detail")

    if reasons:
        return "warning", ", ".join(sorted(set(reasons)))

    return "good", "Message looks acceptable"