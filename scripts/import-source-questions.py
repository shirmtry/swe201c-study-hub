import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
source = root / "SWE201c-extracted.md"
lines = source.read_text(encoding="utf-8").splitlines()

def clean(line):
    return re.sub(r"\s*\\\s*$", "", line).strip()

option_re = re.compile(r"^([A-Z])\.\s*(.+)$")
answer_re = re.compile(r"^[A-Z](?:\s+[A-Z])*$")

questions = []
i = 0
boundary = 0
while i < len(lines):
    line = clean(lines[i])
    match = option_re.match(line)
    if not match:
        i += 1
        continue

    question_lines = []
    j = i - 1
    while j >= boundary:
        candidate = clean(lines[j])
        if not candidate:
            j -= 1
            continue
        if answer_re.match(candidate) and len(candidate) <= 20:
            break
        if j == i - 1:
            pass
        question_lines.append(candidate)
        j -= 1
    question_lines.reverse()

    options = []
    while i < len(lines):
        line = clean(lines[i])
        match = option_re.match(line)
        if match:
            options.append((match.group(1), match.group(2).strip()))
            i += 1
            continue
        break

    if options:
        while i < len(lines) and not clean(lines[i]):
            i += 1
        answer_line = clean(lines[i]) if i < len(lines) else ""
        answer_ids = answer_line.split() if answer_re.match(answer_line) else []
        question_text = " ".join(question_lines)
        question_text = re.sub(r"\s+", " ", question_text).strip()
        ids = [option_id for option_id, _ in options]
        valid_answers = [answer for answer in answer_ids if answer in ids]
        if question_text and len(question_text) > 8 and answer_ids:
            topic = "General Software Engineering"
            low = question_text.lower()
            if "cohesion" in low or "coupling" in low or "modular" in low:
                topic = "Modularity"
            elif "requirement" in low or "wrspm" in low:
                topic = "Requirements"
            elif "architect" in low or "subsystem" in low or "blackboard" in low or "pipe-and-filter" in low or "client-server" in low:
                topic = "Architecture"
            elif "test" in low or "oracle" in low or "fault" in low or "failure" in low:
                topic = "Testing"
            elif "deploy" in low or "rollback" in low or "cutover" in low:
                topic = "Deployment"
            elif "agile" in low or "waterfall" in low or "v-model" in low or "scrum" in low or "incremental" in low:
                topic = "Process Models"

            option_text = dict(options)
            selected_text = "; ".join(option_text[answer] for answer in valid_answers if answer in option_text)
            verification = "verified" if valid_answers == answer_ids and len(valid_answers) == len(answer_ids) else "uncertain"
            questions.append({
                "id": f"src-{len(questions)+1:04d}",
                "topic": topic,
                "question": question_text,
                "type": "multiple" if len(valid_answers) > 1 else "single",
                "options": [{"id": option_id.lower(), "text": text} for option_id, text in options],
                "correctAnswers": [answer.lower() for answer in valid_answers],
                "explanation": ("The extracted source answer key identifies: " + selected_text + ".") if selected_text else "The source answer key did not provide a validated answer.",
                "difficulty": "medium",
                "source": "SWE201c.docx / SWE201c-extracted.md",
                "verificationStatus": verification,
                "contentType": "source-derived",
                "verified": verification == "verified",
            })
            boundary = i
        else:
            boundary = i

# Remove duplicate question text
unique = []
seen = set()
for item in questions:
    key = re.sub(r"[^a-z0-9]+", " ", item["question"].lower()).strip()
    if key not in seen:
        seen.add(key)
        unique.append(item)

out = root / "data" / "imported-questions.js"
with out.open("w", encoding="utf-8") as handle:
    handle.write("export const importedQuestions = ")
    handle.write(__import__("json").dumps(unique, ensure_ascii=False, indent=2))
    handle.write(";\n")

report = root / "QUESTION_BANK_REPORT.md"
verified = sum(q["verificationStatus"] == "verified" for q in unique)
uncertain = sum(q["verificationStatus"] == "uncertain" for q in unique)
report.write_text(
    "# SWE201c Question Bank Report\n\n"
    f"- Source-derived questions imported from extracted DOCX text: {len(unique)}\n"
    f"- Verified answer keys: {verified}\n"
    f"- Uncertain answer keys: {uncertain}\n"
    "- Existing curated questions: 40\n"
    "- Generated supplementary questions: 0\n"
    "- Image-only questions: Not imported without readable, validated OCR text\n",
    encoding="utf-8",
)

print(f"Imported {len(unique)} source-derived questions ({verified} verified, {uncertain} uncertain)")
