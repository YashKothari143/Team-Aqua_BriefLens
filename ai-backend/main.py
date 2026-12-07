from agent1_extractor import extract_requirements
from agent2_detector import analyze_gaps
from agent3_interview import generate_clarification_questions
from agent4_brief import generate_final_brief

print("===== BriefLens Complete 4-Agent Pipeline Test =====")

project_description = """
I need an e-commerce website for my clothing business.
Users should be able to create accounts, log in and browse products.
I also need an admin dashboard to manage products.
The website should work on mobile devices quickly.
The project must be completed within 20 days.
"""

print("\n[1/4] Running Agent 1 (Extraction)...")
extracted = extract_requirements(project_description)

print("\n[2/4] Running Agent 2 (Gap Analysis)...")
gap_result = analyze_gaps(extracted)

print("\n[3/4] Running Agent 3 (Interview Questions)...")
interview_result = generate_clarification_questions(gap_result)

print("\n[4/4] Running Agent 4 (Project Brief Generator)...")
final_brief = generate_final_brief(extracted, gap_result, interview_result)

print("\n===== FINAL PROJECT BRIEF =====")
print(final_brief.model_dump_json(indent=4))