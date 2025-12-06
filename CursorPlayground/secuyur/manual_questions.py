#!/usr/bin/env python3
"""
Manually extract practice questions since parser isn't working perfectly
"""

import json
import re

def create_chapter1_questions():
    """Manually create Chapter 1 practice questions based on the extracted text"""

    questions = [
        {
            "id": "1",
            "question": "Management within your organization has defined a use case to support the confidentiality of data stored in a database. Which of the following solutions will BEST meet this need?",
            "options": {
                "A": "Hashing",
                "B": "Disk redundancies",
                "C": "Encryption",
                "D": "Patching"
            },
            "correct_answer": "C",
            "explanation": "Encryption is the best choice to provide confidentiality of any type of information, including data stored in a database. Hashing supports a use case of supporting integrity. Disk redundancies provide resilience and increase availability. Patching systems increases availability and reliability."
        },
        {
            "id": "2",
            "question": "Apu manages network devices in his store and maintains copies of the configuration files for all the managed routers and switches. On a weekly basis, he creates hashes for these files and compares them with hashes he created on the same files the previous week. Which of the following use cases is he MOST likely supporting?",
            "options": {
                "A": "Supporting confidentiality",
                "B": "Supporting integrity",
                "C": "Supporting encryption",
                "D": "Supporting availability"
            },
            "correct_answer": "B",
            "explanation": "He is most likely using a use case of supporting integrity. By verifying that the hashes are the same on the configuration files, he is verifying that the files have not changed."
        },
        {
            "id": "3",
            "question": "Which of the following is a cryptographic algorithm that will create a fixed-length output from a data file but cannot be used to re-create the original data file?",
            "options": {
                "A": "MD5",
                "B": "AES",
                "C": "IDS",
                "D": "SIEM"
            },
            "correct_answer": "A",
            "explanation": "MD5 is a hashing algorithm that creates a fixed-length hash from an input file but cannot be used to re-create the original data file. AES is a symmetric encryption algorithm that can encrypt and decrypt data. An IDS is an intrusion detection system. SIEM is a security information and event management system."
        },
        {
            "id": "4",
            "question": "Your organization hosts an e-commerce web server selling digital products. The server randomly experiences a high volume of sales and usage, which causes spikes in resource usage. These spikes occasionally take the server down. Which of the following should be implemented to prevent these outages?",
            "options": {
                "A": "Elasticity",
                "B": "Scalability",
                "C": "Normalization",
                "D": "Stored procedures"
            },
            "correct_answer": "A",
            "explanation": "Elasticity allows systems to dynamically add or remove resources based on demand. When the server experiences high usage spikes, elasticity would automatically add resources. When usage returns to normal, elasticity would remove the extra resources."
        },
        {
            "id": "5",
            "question": "An administrator recently installed an IDS to help reduce the impact of security incidents. Which of the following BEST identifies the control type of an IDS?",
            "options": {
                "A": "Preventive",
                "B": "Physical",
                "C": "Deterrent",
                "D": "Detective"
            },
            "correct_answer": "D",
            "explanation": "An intrusion detection system (IDS) is a detective control. It detects attacks and reports on them. It doesn't prevent attacks. A preventive control attempts to prevent security incidents. Physical controls are controls you can physically touch. A deterrent control attempts to deter or discourage potential attackers."
        }
    ]

    return questions

if __name__ == "__main__":
    questions = create_chapter1_questions()

    # Save to file
    with open("C:/Users/Owner/Documents/Developer Projects/CursorPlayground/secuyur/chapter1_questions_manual.json", 'w', encoding='utf-8') as f:
        json.dump(questions, f, indent=2, ensure_ascii=False)

    print(f"Created {len(questions)} Chapter 1 practice questions manually")
    for q in questions:
        print(f"Question {q['id']}: {q['correct_answer']} is correct")