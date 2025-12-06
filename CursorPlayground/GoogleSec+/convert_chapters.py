#!/usr/bin/env python3

# Convert old chapter format to new TailwindCSS format

google_chapters = [
    {
        "num": 4,
        "title": "Assets & Threats",
        "modules": [
            "Asset Security",
            "Threat Modeling",
            "Vulnerability Management",
            "Risk Assessment"
        ]
    },
    {
        "num": 5,
        "title": "Detection & Response",
        "modules": [
            "SIEM Tools",
            "Log Analysis",
            "Incident Detection",
            "Containment & Recovery"
        ]
    },
    {
        "num": 6,
        "title": "Incident Detection & Response",
        "modules": [
            "Incident Response Plans",
            "Communication & Documentation",
            "Forensic Evidence",
            "Post-Incident Activities"
        ]
    },
    {
        "num": 7,
        "title": "Security Automation with Python",
        "modules": [
            "Python for Security",
            "Automation Scripts",
            "Security Playbooks",
            "Workflow Integration"
        ]
    },
    {
        "num": 8,
        "title": "Professional Preparation & Job Readiness",
        "modules": [
            "Portfolio Projects",
            "Job Preparation",
            "Interview Skills",
            "Career Development"
        ]
    }
]

def generate_chapter_html(chapter, course="google"):
    html = f'''                        <!-- Chapter {chapter["num"]} -->
                        <div class="chapter-item">
                            <div class="chapter-header flex items-center gap-2 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg cursor-pointer transition-colors duration-200">
                                <i class="fas fa-chevron-right chapter-toggle text-xs text-gray-400 transition-transform duration-200"></i>
                                <span class="chapter-title flex-1 text-sm font-medium text-gray-700 dark:text-gray-300">Chapter {chapter["num"]}: {chapter["title"]}</span>
                                <span class="chapter-progress bg-gray-200 dark:bg-gray-600 text-xs px-2 py-1 rounded-full text-gray-600 dark:text-gray-400">0/4</span>
                            </div>
                            <div class="module-list ml-6 mt-1 space-y-1 hidden">'''

    for i, module in enumerate(chapter["modules"], 1):
        html += f'''
                                <a href="#module" class="nav-link module-link flex items-center gap-3 px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-all duration-200" data-course="{course}" data-chapter="{chapter["num"]}" data-module="{i}">
                                    <span class="module-status w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-full"></span>
                                    Module {i}: {module}
                                </a>'''

    html += '''
                            </div>
                        </div>'''

    return html

# Generate HTML for all chapters
print("Generated HTML for Google Cybersecurity chapters 4-8:")
print()
for chapter in google_chapters:
    print(generate_chapter_html(chapter))
    print()