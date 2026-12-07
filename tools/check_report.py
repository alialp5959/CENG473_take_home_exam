"""Pre-submission check for the final report.

Usage:  python3 tools/check_report.py path/to/<studentID>.pdf   (or a .docx)
Checks: file name, leftover template hints, filled cover fields, all 5+5+5 sections,
reference count, and very long quotes (similarity risk). Prints a checklist.
"""
import re, subprocess, sys, pathlib

def text_of(path):
    if path.suffix == ".pdf":
        return subprocess.run(["pdftotext", "-layout", str(path), "-"], capture_output=True, text=True).stdout
    if path.suffix == ".docx":
        return subprocess.run(["pandoc", "-t", "plain", str(path)], capture_output=True, text=True).stdout
    sys.exit("Give a .pdf or .docx file")

def main():
    path = pathlib.Path(sys.argv[1])
    t = text_of(path)
    ok = lambda c, m: print(("  [OK]   " if c else "  [FIX]  ") + m)
    print(f"Checking {path.name}")
    if path.suffix == ".pdf":
        ok(re.fullmatch(r"\d+\.pdf", path.name) is not None, "file name is <studentID>.pdf (digits only)")
    ok("TEMPLATE NOTE" not in t, "template note removed")
    hints = re.findall(r"\[ [^\]]{3,}? \]", t)
    ok(not hints, f"no grey [ … ] hints left ({len(hints)} found)")
    for f in ["Student ID", "Student Name"]:
        m = re.search(f + r":[ \t]*(\S.*)", t)
        ok(bool(m and m.group(1).strip() and not m.group(1).startswith("Student")), f"{f} filled in")
    ok(len(re.findall(r"^\s*\d\.\d \S", t, re.M)) >= 25, "Part I has 25 incident subsections")
    ok(len(re.findall(r"Case [1-5]:", t)) >= 10, "Part II-1 and II-2 have 5 cases each")
    urls = set(re.findall(r"https?://\S+", t))
    ok(len(urls) >= 15, f"references contain URLs ({len(urls)} unique)")
    body = t.split("References")[0] if "References" in t else t
    quotes = re.findall(r"[\"“]([^\"”]{200,})[\"”]", body, re.S)
    ok(not quotes, f"no very long quotes (>200 chars) that raise similarity ({len(quotes)} found)")
    for q in quotes[:5]:
        print("         -> " + q[:90].replace("\n", " ") + "…")

if __name__ == "__main__":
    main()
