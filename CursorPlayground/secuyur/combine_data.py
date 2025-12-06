#!/usr/bin/env python3
"""
Combine the main parsed data with the practice questions
"""

import json
from pathlib import Path

def combine_chapter_data():
    """Combine main parsed data with practice questions"""

    # Load main chapter data
    main_file = Path("C:/Users/Owner/Documents/Developer Projects/CursorPlayground/secuyur/chapter1_parsed.json")
    questions_file = Path("C:/Users/Owner/Documents/Developer Projects/CursorPlayground/secuyur/chapter1_questions_manual.json")

    with open(main_file, 'r', encoding='utf-8') as f:
        main_data = json.load(f)

    with open(questions_file, 'r', encoding='utf-8') as f:
        questions_data = json.load(f)

    # Add practice questions to main data
    main_data["chapter_1"]["practice_questions"] = questions_data

    # Save combined data
    output_file = Path("C:/Users/Owner/Documents/Developer Projects/CursorPlayground/secuyur/chapter1_final.json")
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(main_data, f, indent=2, ensure_ascii=False)

    print(f"Combined data saved to {output_file}")
    return main_data

def generate_final_statistics(data):
    """Generate final extraction statistics"""
    stats = {
        "core_content_sections": len(data["chapter_1"]["core_content"]),
        "remember_this_boxes": len(data["chapter_1"]["remember_this"]),
        "key_terms": len(data["chapter_1"]["key_terms"]),
        "commands": len(data["chapter_1"]["commands"]),
        "practice_questions": len(data["chapter_1"]["practice_questions"]),
        "figures": len(data["chapter_1"]["figures"]),
        "bullet_lists": len(data["chapter_1"]["bullet_lists"])
    }
    return stats

if __name__ == "__main__":
    print("Combining Chapter 1 data...")
    combined_data = combine_chapter_data()
    stats = generate_final_statistics(combined_data)

    print("\nFinal Extraction Statistics:")
    print("=" * 40)
    for key, value in stats.items():
        print(f"  {key.replace('_', ' ').title()}: {value}")
    print("=" * 40)

    print(f"\nSample content extracted:")
    print(f"First Remember This box: {combined_data['chapter_1']['remember_this'][0]['content'][:100]}...")
    print(f"First practice question: {combined_data['chapter_1']['practice_questions'][0]['question'][:100]}...")
    print(f"Sample key term: {list(combined_data['chapter_1']['key_terms'].keys())[5]}")