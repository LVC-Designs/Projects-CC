# Google Cybersecurity Certificate
## Course 1: Security Fundamentals
### Module 2: The Evolution of Cybersecurity

#### Module Overview
This module explores how cybersecurity threats have evolved from early computer viruses to modern sophisticated attacks, the establishment of security response teams, and introduces the eight CISSP security domains that organize security work.

---

### 1. HISTORICAL ATTACKS AND THEIR IMPACT

#### Key Terminology Foundation
- **Computer Virus:** Malicious code that interferes with operations, damages data/software, attaches to programs/documents, and spreads across networks
- **Malware:** Modern term for software designed to harm devices or networks (viruses are now considered a type of malware)

#### 1986: The Brain Virus
- **Created by:** Alvi brothers in Pakistan
- **Original Intent:** Track illegal copies of medical software and prevent piracy
- **What Actually Happened:**
  - Infected computers using pirated software
  - Spread to any disk inserted into infected computers
  - Global spread within months (unintentional)
- **Impact:**
  - Slowed productivity significantly
  - Disrupted business operations worldwide
  - First widespread PC virus
- **Legacy:** Emphasized need for security planning and maintenance strategies

#### 1988: The Morris Worm
- **Created by:** Robert Morris (Cornell graduate student)
- **Original Intent:** Assess the size of the internet
- **What Went Wrong:**
  - Failed to track already-compromised computers
  - Kept re-installing until computers crashed from memory overload
- **Damage:**
  - 6,000 computers affected (10% of internet at the time)
  - Millions in damages from disruptions and removal efforts
- **Legacy:** Led to establishment of Computer Emergency Response Teams (CERTs)

---

### 2. ATTACKS IN THE DIGITAL AGE

#### 2000: LoveLetter Attack (ILOVEYOU Virus)
- **Created by:** Onel De Guzman
- **Method:** First major social engineering attack
  - Email subject: "I Love You"
  - Attachment: "Love Letter For You"
  - Auto-spread through victims' address books
- **Purpose:** Steal internet login credentials
- **Impact:**
  - 45 million computers infected globally
  - Over $10 billion in damages
- **Significance:** Demonstrated power of social engineering, exploiting trust rather than just technical vulnerabilities

#### 2017: Equifax Breach
- **Type:** Major data breach through multiple security failures
- **Impact:**
  - 143 million customer records stolen
  - 40% of Americans affected
  - Exposed: SSNs, birth dates, driver's licenses, addresses, credit cards
- **Root Cause:** Multiple known vulnerabilities left unpatched for months
- **Consequences:**
  - $575+ million settlement with U.S. government
  - Alerted companies to financial impact of breaches
  - Emphasized need for preventative measures

---

### 3. MODERN ATTACK METHODS

#### Phishing Attacks
| Type | Description |
|------|------------|
| **Business Email Compromise (BEC)** | Impersonates known source for financial gain |
| **Spear Phishing** | Targets specific user/group, appears from trusted source |
| **Whaling** | Spear phishing targeting executives |
| **Vishing** | Voice communication exploitation |
| **Smishing** | Text message exploitation |
| **Social Media Phishing** | Gathers target info from social media first |

#### Malware Types
| Type | Characteristics |
|------|----------------|
| **Virus** | Needs user initiation, hides in files, damages data |
| **Worm** | Self-replicates, spreads independently, no download needed |
| **Ransomware** | Encrypts data, demands payment for restoration |
| **Spyware** | Gathers/sells information without consent |

#### Social Engineering Techniques
| Type | Method |
|-----------|--------|
| **Watering Hole** | Compromises frequently visited websites |
| **USB Baiting** | Leaves infected USB devices for victims to find |
| **Physical Social Engineering** | Impersonates employees/vendors for physical access |

#### Why Social Engineering Works - Seven Principles
1. **Authority:** People conditioned to respect authority figures
2. **Intimidation:** Bullying tactics to force compliance
3. **Consensus/Social Proof:** "Others have done this"
4. **Scarcity:** Limited supply creates urgency
5. **Familiarity:** Fake emotional connections
6. **Trust:** Builds relationships over time to exploit
7. **Urgency:** Pressure to act without thinking

---

### 4. THE EIGHT CISSP SECURITY DOMAINS

#### Domain 1: Security and Risk Management
- **Focus:** Goals, objectives, risk mitigation, compliance, business continuity, law
- **Example Task:** Update policies for HIPAA compliance changes
- **Key Areas:** Legal, regulatory, professional standards

#### Domain 2: Asset Security
- **Focus:** Securing digital/physical assets, data lifecycle management
- **Example Task:** Proper disposal of old equipment with confidential data
- **Key Areas:** Data classification, retention, destruction

#### Domain 3: Security Architecture and Engineering
- **Focus:** Effective tools, systems, and processes for data security
- **Example Task:** Configure firewalls to prevent attacks
- **Key Areas:** Security models, capabilities, vulnerabilities

#### Domain 4: Communication and Network Security
- **Focus:** Managing physical networks and wireless communications
- **Example Task:** Create policies to prevent unsecured hotspot usage
- **Key Areas:** Network components, secure design principles

#### Domain 5: Identity and Access Management (IAM)
- **Focus:** Control and manage access to assets
- **Example Task:** Set up employee keycard access systems
- **Key Areas:** Authentication, authorization, accountability

#### Domain 6: Security Assessment and Testing
- **Focus:** Security control testing, audits, monitoring
- **Example Task:** Audit user permissions for payroll access
- **Key Areas:** Vulnerability assessments, security audits

#### Domain 7: Security Operations
- **Focus:** Investigations and preventative measures
- **Example Task:** Respond to unknown device on network
- **Key Areas:** Incident response, logging, monitoring

#### Domain 8: Software Development Security
- **Focus:** Secure coding practices in development lifecycle
- **Example Task:** Advise on mobile app password policies
- **Key Areas:** Secure design, coding, testing

---

### 5. THREAT ACTORS AND MOTIVATIONS

#### Threat Actor Types
| Type | Characteristics | Motivations |
|------|----------------|-------------|
| **Advanced Persistent Threats (APTs)** | Expert level, long-term presence, target large organizations/governments | Critical infrastructure damage, intellectual property theft |
| **Insider Threats** | Abuse authorized access | Sabotage, corruption, espionage, data leaks |
| **Hacktivists** | Politically motivated | Demonstrations, propaganda, social change, fame |

#### Hacker Categories
1. **Authorized (Ethical) Hackers**
   - Follow code of ethics and law
   - Conduct risk evaluations
   - Motivated to protect

2. **Semi-Authorized (Researchers)**
   - Find vulnerabilities
   - Don't exploit findings
   - Academic/research motivated

3. **Unauthorized (Unethical) Hackers**
   - Malicious actors
   - Ignore laws
   - Financial gain motivated

#### Other Threat Actor Categories
- **Script Kiddies:** New/unskilled, using existing tools
- **Hackers for Hire:** Work for pay, regardless of ethics
- **Vigilante Hackers:** Self-appointed protectors against unethical hackers

---

### 6. ADDITIONAL ATTACK TYPES BY DOMAIN

| Attack Type | Description | CISSP Domain |
|-------------|-------------|--------------|
| **Password Attacks** | Brute force, rainbow tables | Communication & Network Security |
| **Physical Attacks** | Malicious USB cables, card skimming | Asset Security |
| **Adversarial AI** | Manipulates AI/ML for efficient attacks | Communication & Network Security, IAM |
| **Supply-Chain Attacks** | Targets any point in supply chain | Multiple domains |
| **Cryptographic Attacks** | Birthday, collision, downgrade attacks | Communication & Network Security |

---

### 7. INCIDENT MANAGEMENT INSIGHTS

#### Sean's Advice: Managing Your First Data Breach
1. **Keep Your Cool:** Be the calm person when others panic
2. **Prioritize Containment:** Stop data hemorrhaging first
   - Shut down servers if needed
   - Cut communications if necessary
   - Stop data loss at all costs
3. **Follow the Plan:** Execute incident management procedures
4. **Investigation Second:** Contain first, investigate after

#### Real Example: eBay Server Incident
- Found server with 20 million credit cards
- Led to review of third-party data handling
- Highlighted need for proper server wiping procedures

---

### 8. KEY TAKEAWAYS

1. **Historical Perspective:** Early attacks (Brain, Morris) shaped modern security practices
2. **Evolution:** Attacks evolved from technical exploits to social engineering
3. **Social Engineering Power:** Exploits human psychology, not just technical weaknesses
4. **Domain Organization:** Eight CISSP domains provide framework for security work
5. **Threat Landscape:** Diverse threat actors with varying motivations and capabilities
6. **Incident Response:** Containment first, investigation second
7. **Continuous Learning:** Security professionals must adapt to evolving threats

---

### 9. PRACTICE QUESTIONS

#### Knowledge Check
1. What percentage of the internet did the Morris worm affect in 1988?
2. How much did the Equifax breach settlement cost?
3. Name the seven principles that make social engineering effective
4. What's the difference between a virus and a worm?
5. Which CISSP domain covers secure coding practices?
6. What does APT stand for and what are their typical targets?
7. What was the first major social engineering attack?
8. What organization type was created after the Morris worm?

#### Scenario-Based
1. Your organization hasn't patched known vulnerabilities for 3 months. Which breach does this resemble?
2. An email arrives saying "Quarterly Report" from your CEO. What attack type might this be?
3. You find a USB drive in the parking lot. What attack is this likely to be?
4. Which domain would handle setting up employee badge access?

#### Critical Thinking
1. Why are insider threats often more dangerous than external threats?
2. How did the LoveLetter attack change security awareness training?
3. Why do social engineering attacks remain effective despite awareness?

---

### 10. VOCABULARY SUMMARY

**Core Terms to Master:**
- Malware, Virus, Worm, Ransomware, Spyware
- Phishing (and all variants: spear, whaling, vishing, smishing)
- Social Engineering and its seven principles
- APT, Insider Threat, Hacktivist
- CISSP Eight Domains
- CERT/CSIRT
- BEC, USB Baiting, Watering Hole