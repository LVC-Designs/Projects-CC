class CyberSecHub {
    constructor() {
        this.currentPage = 'dashboard';
        this.currentModule = null;
        this.studyData = this.loadStudyData();
        this.flashcards = new FlashcardSystem(this);
        this.quiz = new QuizSystem(this);
        this.init();
    }

    init() {
        this.initEventListeners();
        this.initTheme();
        this.updateDashboard();
    }

    initEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleNavigation(e.target.closest('.nav-link'));
            });
        });

        // Chapter toggles
        document.querySelectorAll('.chapter-header').forEach(header => {
            header.addEventListener('click', (e) => {
                this.toggleChapter(e.currentTarget);
            });
        });

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Sidebar toggle for mobile
        const sidebarToggle = document.getElementById('sidebarToggle');
        const sidebar = document.getElementById('sidebar');
        if (sidebarToggle && sidebar) {
            sidebarToggle.addEventListener('click', () => {
                sidebar.classList.toggle('-translate-x-full');
            });
        }

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        // Chapter management
        document.querySelectorAll('.add-chapter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.showAddChapterModal(e.target.dataset.course);
            });
        });

        // Modal controls
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => {
                this.closeModal();
            });
        });

        // Content management
        this.initContentManagement();

        // Study goals
        document.getElementById('studyGoal').addEventListener('change', (e) => {
            this.updateStudyGoal(e.target.value);
        });

        // Data import/export
        document.getElementById('exportData').addEventListener('click', () => {
            this.exportData();
        });

        document.getElementById('importData').addEventListener('click', () => {
            this.importData();
        });
    }

    handleNavigation(link) {
        const page = link.dataset.page;
        const course = link.dataset.course;
        const chapter = link.dataset.chapter;
        const module = link.dataset.module;

        // Update active nav - remove active styles from all nav links
        document.querySelectorAll('.nav-link').forEach(l => {
            l.classList.remove('text-white', 'bg-primary');
            l.classList.add('text-gray-700', 'dark:text-gray-300');
        });

        // Add active styles to clicked link
        if (page || (course && chapter && module)) {
            link.classList.remove('text-gray-700', 'dark:text-gray-300');
            link.classList.add('text-white', 'bg-primary');
        }

        if (page) {
            this.showPage(page);
        } else if (course && chapter && module) {
            this.showModule(course, chapter, module);
        }
    }

    toggleChapter(chapterHeader) {
        const toggle = chapterHeader.querySelector('.chapter-toggle');
        const moduleList = chapterHeader.parentNode.querySelector('.module-list');
        const isExpanded = toggle.classList.contains('expanded');

        if (isExpanded) {
            toggle.classList.remove('expanded');
            moduleList.classList.add('hidden');
        } else {
            toggle.classList.add('expanded');
            moduleList.classList.remove('hidden');
        }
    }

    showPage(pageId) {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.classList.add('active');
            this.currentPage = pageId;

            // Load page-specific content
            this.loadPageContent(pageId);
        }
    }

    showModule(course, chapter, moduleId) {
        this.currentModule = { course, chapter, moduleId };
        this.loadModuleContent(course, chapter, moduleId);
        this.showPage('module');
    }

    loadPageContent(pageId) {
        switch(pageId) {
            case 'flashcards':
                this.loadFlashcardsPage();
                break;
            case 'quiz':
                this.loadQuizPage();
                break;
            case 'notes':
                this.loadNotesPage();
                break;
            case 'reference':
                this.loadReferencePage();
                break;
            case 'study-tools':
                this.loadStudyToolsPage();
                break;
            case 'settings':
                this.loadSettingsPage();
                break;
        }
    }

    loadModuleContent(course, chapter, moduleId) {
        const moduleTitle = document.getElementById('moduleTitle');
        const moduleContent = document.getElementById('moduleContent');

        // Get default title from the navigation
        const moduleLink = document.querySelector(`[data-course="${course}"][data-chapter="${chapter}"][data-module="${moduleId}"]`);
        const defaultTitle = moduleLink ? moduleLink.textContent.trim().replace(/Module \d+:\s*/, '') : 'Module Content';

        moduleTitle.textContent = `Chapter ${chapter}, Module ${moduleId}: ${defaultTitle}`;

        // Load actual module content
        const content = this.getModuleContent(course, chapter, moduleId, defaultTitle);
        console.log('Loading content for:', course, chapter, moduleId);
        console.log('Content length:', content.length);
        console.log('Content preview:', content.substring(0, 200));
        moduleContent.innerHTML = content;

        // Update module as viewed
        this.updateModuleStatus(course, chapter, moduleId, 'viewed');
    }

    getModuleContent(course, chapter, moduleId, title) {
        // Sample content database - in a real app this would come from a CMS or API
        const contentDatabase = {
            google: {
                1: {
                    1: {
                        title: "Introduction to Cybersecurity",
                        content: `
                            <div class="max-w-6xl mx-auto">
                                <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8">

                                    <!-- Header Section -->
                                    <div class="mb-8">
                                        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-4">🛡️ Introduction to Cybersecurity</h1>
                                        <p class="text-lg text-gray-700 dark:text-gray-100 leading-relaxed">
                                            Cybersecurity is the practice of protecting systems, networks, and programs from digital attacks.
                                            This comprehensive field encompasses multiple disciplines and requires understanding of both technical
                                            and human factors that contribute to effective security posture.
                                        </p>
                                    </div>

                                    <!-- Core Concepts Section -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-key text-primary mr-3"></i>
                                            1. CORE SECURITY PRINCIPLES
                                        </h2>

                                        <div class="grid md:grid-cols-3 gap-6 mb-6">
                                            <div class="bg-red-50 dark:bg-red-900/20 rounded-xl p-6 border-l-4 border-red-500">
                                                <div class="text-center mb-4">
                                                    <div class="w-16 h-16 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center mx-auto mb-3">
                                                        <i class="fas fa-eye-slash text-2xl text-red-600 dark:text-red-400"></i>
                                                    </div>
                                                    <h3 class="font-bold text-red-700 dark:text-red-300 text-lg">Confidentiality</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 text-sm mb-3">
                                                    Protecting information from unauthorized disclosure and ensuring data privacy.
                                                </p>
                                                <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                    <li>• Encryption of sensitive data</li>
                                                    <li>• Access control mechanisms</li>
                                                    <li>• Data classification systems</li>
                                                    <li>• Privacy protection measures</li>
                                                </ul>
                                            </div>

                                            <div class="bg-green-50 dark:bg-green-900/20 rounded-xl p-6 border-l-4 border-green-500">
                                                <div class="text-center mb-4">
                                                    <div class="w-16 h-16 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mx-auto mb-3">
                                                        <i class="fas fa-check-double text-2xl text-green-600 dark:text-green-400"></i>
                                                    </div>
                                                    <h3 class="font-bold text-green-700 dark:text-green-300 text-lg">Integrity</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 text-sm mb-3">
                                                    Ensuring data accuracy and preventing unauthorized modifications.
                                                </p>
                                                <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                    <li>• Digital signatures</li>
                                                    <li>• Hash functions</li>
                                                    <li>• Version control systems</li>
                                                    <li>• Change management processes</li>
                                                </ul>
                                            </div>

                                            <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border-l-4 border-blue-500">
                                                <div class="text-center mb-4">
                                                    <div class="w-16 h-16 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center mx-auto mb-3">
                                                        <i class="fas fa-server text-2xl text-blue-600 dark:text-blue-400"></i>
                                                    </div>
                                                    <h3 class="font-bold text-blue-700 dark:text-blue-300 text-lg">Availability</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 text-sm mb-3">
                                                    Ensuring systems and data are accessible when needed by authorized users.
                                                </p>
                                                <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                    <li>• Redundant systems</li>
                                                    <li>• Disaster recovery planning</li>
                                                    <li>• Load balancing</li>
                                                    <li>• DDoS protection</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Career Paths Section -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-briefcase text-primary mr-3"></i>
                                            2. CYBERSECURITY CAREER PATHS
                                        </h2>

                                        <div class="grid md:grid-cols-2 gap-6">
                                            <div class="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-6">
                                                <h3 class="text-lg font-bold text-purple-800 dark:text-purple-200 mb-4">
                                                    <i class="fas fa-search mr-2"></i>Security Analyst
                                                </h3>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">
                                                    Monitor security events, analyze threats, and respond to incidents.
                                                </p>
                                                <div class="text-sm">
                                                    <p class="font-medium text-gray-800 dark:text-gray-100 mb-2">Key Skills:</p>
                                                    <ul class="text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• SIEM tools (Splunk, QRadar)</li>
                                                        <li>• Network traffic analysis</li>
                                                        <li>• Incident response procedures</li>
                                                        <li>• Threat intelligence analysis</li>
                                                    </ul>
                                                </div>
                                            </div>

                                            <div class="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-6">
                                                <h3 class="text-lg font-bold text-indigo-800 dark:text-indigo-200 mb-4">
                                                    <i class="fas fa-bug mr-2"></i>Penetration Tester
                                                </h3>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">
                                                    Simulate cyberattacks to identify vulnerabilities and weaknesses.
                                                </p>
                                                <div class="text-sm">
                                                    <p class="font-medium text-gray-800 dark:text-gray-100 mb-2">Key Skills:</p>
                                                    <ul class="text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• Ethical hacking techniques</li>
                                                        <li>• Vulnerability assessment tools</li>
                                                        <li>• Network and web app testing</li>
                                                        <li>• Reporting and remediation</li>
                                                    </ul>
                                                </div>
                                            </div>

                                            <div class="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-6">
                                                <h3 class="text-lg font-bold text-orange-800 dark:text-orange-200 mb-4">
                                                    <i class="fas fa-fire mr-2"></i>Incident Response Specialist
                                                </h3>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">
                                                    Handle security breaches and coordinate emergency response efforts.
                                                </p>
                                                <div class="text-sm">
                                                    <p class="font-medium text-gray-800 dark:text-gray-100 mb-2">Key Skills:</p>
                                                    <ul class="text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• Digital forensics</li>
                                                        <li>• Crisis management</li>
                                                        <li>• Malware analysis</li>
                                                        <li>• Communication skills</li>
                                                    </ul>
                                                </div>
                                            </div>

                                            <div class="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-6">
                                                <h3 class="text-lg font-bold text-teal-800 dark:text-teal-200 mb-4">
                                                    <i class="fas fa-cogs mr-2"></i>Security Engineer
                                                </h3>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">
                                                    Design and implement security solutions and infrastructure.
                                                </p>
                                                <div class="text-sm">
                                                    <p class="font-medium text-gray-800 dark:text-gray-100 mb-2">Key Skills:</p>
                                                    <ul class="text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• Security architecture design</li>
                                                        <li>• Cloud security platforms</li>
                                                        <li>• Automation and scripting</li>
                                                        <li>• Risk assessment</li>
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Threat Landscape Section -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-exclamation-triangle text-warning mr-3"></i>
                                            3. COMMON THREATS AND ATTACKS
                                        </h2>

                                        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                            <div class="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 text-center border border-red-200 dark:border-red-800">
                                                <div class="text-3xl mb-3">🦠</div>
                                                <h4 class="font-bold text-red-800 dark:text-red-200 mb-2">Malware</h4>
                                                <p class="text-xs text-gray-700 dark:text-gray-200">Viruses, trojans, ransomware, spyware</p>
                                            </div>
                                            <div class="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4 text-center border border-orange-200 dark:border-orange-800">
                                                <div class="text-3xl mb-3">🎣</div>
                                                <h4 class="font-bold text-orange-800 dark:text-orange-200 mb-2">Phishing</h4>
                                                <p class="text-xs text-gray-700 dark:text-gray-200">Email, SMS, and web-based social engineering</p>
                                            </div>
                                            <div class="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4 text-center border border-yellow-200 dark:border-yellow-800">
                                                <div class="text-3xl mb-3">🔓</div>
                                                <h4 class="font-bold text-yellow-800 dark:text-yellow-200 mb-2">Data Breaches</h4>
                                                <p class="text-xs text-gray-700 dark:text-gray-200">Unauthorized access to sensitive information</p>
                                            </div>
                                            <div class="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4 text-center border border-purple-200 dark:border-purple-800">
                                                <div class="text-3xl mb-3">🚫</div>
                                                <h4 class="font-bold text-purple-800 dark:text-purple-200 mb-2">DDoS</h4>
                                                <p class="text-xs text-gray-700 dark:text-gray-200">Distributed denial of service attacks</p>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Vocabulary Summary -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-book text-accent mr-3"></i>
                                            4. VOCABULARY SUMMARY
                                        </h2>

                                        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
                                            <div class="grid md:grid-cols-2 gap-6">
                                                <div>
                                                    <h3 class="font-bold text-gray-900 dark:text-white mb-3">Core Terms</h3>
                                                    <div class="space-y-2 text-sm">
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">Asset</span> <span class="text-gray-700 dark:text-gray-200">- Anything of value that needs protection</span></div>
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">Threat</span> <span class="text-gray-700 dark:text-gray-200">- Potential danger to an asset</span></div>
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">Vulnerability</span> <span class="text-gray-700 dark:text-gray-200">- Weakness that can be exploited</span></div>
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">Risk</span> <span class="text-gray-700 dark:text-gray-200">- Likelihood of threat exploiting vulnerability</span></div>
                                                    </div>
                                                </div>
                                                <div>
                                                    <h3 class="font-bold text-gray-900 dark:text-white mb-3">Security Controls</h3>
                                                    <div class="space-y-2 text-sm">
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">Firewall</span> <span class="text-gray-700 dark:text-gray-200">- Network traffic filtering system</span></div>
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">Encryption</span> <span class="text-gray-700 dark:text-gray-200">- Data protection through encoding</span></div>
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">MFA</span> <span class="text-gray-700 dark:text-gray-200">- Multi-factor authentication</span></div>
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">IDS</span> <span class="text-gray-700 dark:text-gray-200">- Intrusion detection system</span></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Practice Questions -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-question-circle text-primary mr-3"></i>
                                            5. PRACTICE QUESTIONS
                                        </h2>

                                        <div class="space-y-4">
                                            <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border-l-4 border-blue-500">
                                                <h4 class="font-bold text-blue-800 dark:text-blue-200 mb-2">Question 1:</h4>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">Which of the following best describes the CIA triad in cybersecurity?</p>
                                                <div class="space-y-1 text-sm text-gray-700 dark:text-gray-200">
                                                    <p>A) Central Intelligence Agency security framework</p>
                                                    <p>B) Confidentiality, Integrity, and Availability</p>
                                                    <p>C) Computer Information Assurance</p>
                                                    <p>D) Critical Infrastructure Assessment</p>
                                                </div>
                                                <div class="mt-3 p-3 bg-green-100 dark:bg-green-900/30 rounded text-sm">
                                                    <strong class="text-green-800 dark:text-green-200">Answer: B)</strong> <span class="text-gray-700 dark:text-gray-200">The CIA triad represents the three core principles of cybersecurity.</span>
                                                </div>
                                            </div>

                                            <div class="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-6 border-l-4 border-purple-500">
                                                <h4 class="font-bold text-purple-800 dark:text-purple-200 mb-2">Question 2:</h4>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">What is the primary role of a Security Analyst?</p>
                                                <div class="space-y-1 text-sm text-gray-700 dark:text-gray-200">
                                                    <p>A) Writing code for security applications</p>
                                                    <p>B) Monitoring security events and analyzing threats</p>
                                                    <p>C) Designing network infrastructure</p>
                                                    <p>D) Managing IT budgets</p>
                                                </div>
                                                <div class="mt-3 p-3 bg-green-100 dark:bg-green-900/30 rounded text-sm">
                                                    <strong class="text-green-800 dark:text-green-200">Answer: B)</strong> <span class="text-gray-700 dark:text-gray-200">Security Analysts monitor, analyze, and respond to security threats.</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Action Buttons -->
                                    <div class="text-center mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                                        <div class="flex flex-col sm:flex-row gap-4 justify-center">
                                            <button class="btn-primary px-8 py-4 text-lg font-semibold" onclick="window.cyberSecHub.markModuleComplete('google', '1', '1')">
                                                <i class="fas fa-check mr-3"></i>Mark Complete
                                            </button>
                                            <button class="btn-secondary px-8 py-4 text-lg font-semibold" onclick="window.cyberSecHub.showPage('notes')">
                                                <i class="fas fa-sticky-note mr-3"></i>Take Notes
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `
                    },
                    2: {
                        title: "Evolution of Cybersecurity",
                        content: `
                            <div class="max-w-6xl mx-auto">
                                <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8">

                                    <!-- Header Section -->
                                    <div class="mb-8">
                                        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-4">📈 Evolution of Cybersecurity</h1>
                                        <p class="text-lg text-gray-700 dark:text-gray-100 leading-relaxed">
                                            The history of cybersecurity is a fascinating journey from basic access controls to sophisticated AI-driven
                                            threat detection systems. Understanding this evolution helps us appreciate current challenges and anticipate
                                            future security needs in our increasingly connected world.
                                        </p>
                                    </div>

                                    <!-- Timeline Section -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-timeline text-primary mr-3"></i>
                                            1. CYBERSECURITY TIMELINE
                                        </h2>

                                        <div class="space-y-6">
                                            <div class="border-l-4 border-blue-500 pl-6 mb-6 bg-blue-50 dark:bg-blue-900/20 py-4 rounded-r-lg">
                                                <div class="flex items-center mb-3">
                                                    <div class="w-12 h-12 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center mr-4">
                                                        <i class="fas fa-desktop text-blue-600 dark:text-blue-300"></i>
                                                    </div>
                                                    <h3 class="text-xl font-bold text-gray-900 dark:text-white">1970s-1980s: The Beginning</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">
                                                    The dawn of computer security began with mainframe systems and the first computer threats.
                                                </p>
                                                <ul class="text-gray-700 dark:text-gray-200 space-y-1 text-sm">
                                                    <li>• 1971: First computer worm (Creeper) created by Bob Thomas</li>
                                                    <li>• 1975: First documented computer intrusion at Cheyenne Mountain</li>
                                                    <li>• 1982: First PC virus (Elk Cloner) spreads via floppy disks</li>
                                                    <li>• 1986: Computer Fraud and Abuse Act passed in the US</li>
                                                    <li>• Basic password systems and physical security measures</li>
                                                </ul>
                                            </div>

                                            <div class="border-l-4 border-green-500 pl-6 mb-6 bg-green-50 dark:bg-green-900/20 py-4 rounded-r-lg">
                                                <div class="flex items-center mb-3">
                                                    <div class="w-12 h-12 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mr-4">
                                                        <i class="fas fa-globe text-green-600 dark:text-green-300"></i>
                                                    </div>
                                                    <h3 class="text-xl font-bold text-gray-900 dark:text-white">1990s-2000s: Internet Era</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">
                                                    The commercialization of the internet brought new threats and security solutions.
                                                </p>
                                                <ul class="text-gray-700 dark:text-gray-200 space-y-1 text-sm">
                                                    <li>• 1991: First antivirus software becomes commercial (Norton)</li>
                                                    <li>• 1994: SSL (Secure Sockets Layer) protocol developed</li>
                                                    <li>• 1995: First firewall products released</li>
                                                    <li>• 1999: Melissa virus causes $80M+ in damages</li>
                                                    <li>• 2000: ILOVEYOU worm affects millions globally</li>
                                                    <li>• Email security, web filtering, and intrusion detection systems emerge</li>
                                                </ul>
                                            </div>

                                            <div class="border-l-4 border-yellow-500 pl-6 mb-6 bg-yellow-50 dark:bg-yellow-900/20 py-4 rounded-r-lg">
                                                <div class="flex items-center mb-3">
                                                    <div class="w-12 h-12 bg-yellow-100 dark:bg-yellow-800 rounded-full flex items-center justify-center mr-4">
                                                        <i class="fas fa-shield-alt text-yellow-600 dark:text-yellow-300"></i>
                                                    </div>
                                                    <h3 class="text-xl font-bold text-gray-900 dark:text-white">2010s: Advanced Threats</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">
                                                    Sophisticated nation-state attacks and advanced persistent threats emerge.
                                                </p>
                                                <ul class="text-gray-700 dark:text-gray-200 space-y-1 text-sm">
                                                    <li>• 2010: Stuxnet targets industrial control systems</li>
                                                    <li>• 2013: Target breach exposes 40M+ credit card numbers</li>
                                                    <li>• 2017: WannaCry ransomware affects 300k+ computers globally</li>
                                                    <li>• 2017: Equifax breach exposes 147M+ personal records</li>
                                                    <li>• AI and machine learning integrated into security tools</li>
                                                    <li>• SIEM platforms, threat intelligence, and behavioral analysis</li>
                                                </ul>
                                            </div>

                                            <div class="border-l-4 border-red-500 pl-6 mb-6 bg-red-50 dark:bg-red-900/20 py-4 rounded-r-lg">
                                                <div class="flex items-center mb-3">
                                                    <div class="w-12 h-12 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center mr-4">
                                                        <i class="fas fa-cloud text-red-600 dark:text-red-300"></i>
                                                    </div>
                                                    <h3 class="text-xl font-bold text-gray-900 dark:text-white">2020s: Modern Challenges</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">
                                                    Cloud computing, remote work, and IoT devices create new attack surfaces.
                                                </p>
                                                <ul class="text-gray-700 dark:text-gray-200 space-y-1 text-sm">
                                                    <li>• COVID-19 accelerates remote work and digital transformation</li>
                                                    <li>• Supply chain attacks (SolarWinds) affect thousands of organizations</li>
                                                    <li>• Ransomware-as-a-Service (RaaS) business model proliferates</li>
                                                    <li>• Zero Trust architecture becomes mainstream</li>
                                                    <li>• Cloud-native security tools and DevSecOps practices</li>
                                                    <li>• AI-powered threat detection and response automation</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Key Drivers Section -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-cogs text-accent mr-3"></i>
                                            2. KEY DRIVERS OF EVOLUTION
                                        </h2>

                                        <div class="grid md:grid-cols-2 gap-6">
                                            <div class="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
                                                <h3 class="text-lg font-bold text-purple-800 dark:text-purple-200 mb-4">
                                                    <i class="fas fa-rocket mr-2"></i>Technology Advancement
                                                </h3>
                                                <ul class="text-gray-700 dark:text-gray-200 space-y-2 text-sm">
                                                    <li>• Internet proliferation and connectivity</li>
                                                    <li>• Mobile devices and BYOD policies</li>
                                                    <li>• Cloud computing adoption</li>
                                                    <li>• Internet of Things (IoT) expansion</li>
                                                    <li>• Artificial Intelligence integration</li>
                                                </ul>
                                            </div>

                                            <div class="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-6 border border-orange-200 dark:border-orange-800">
                                                <h3 class="text-lg font-bold text-orange-800 dark:text-orange-200 mb-4">
                                                    <i class="fas fa-exclamation-triangle mr-2"></i>Threat Sophistication
                                                </h3>
                                                <ul class="text-gray-700 dark:text-gray-200 space-y-2 text-sm">
                                                    <li>• From script kiddies to nation-states</li>
                                                    <li>• Organized cybercrime syndicates</li>
                                                    <li>• Monetization of cyber attacks</li>
                                                    <li>• Advanced persistent threats (APTs)</li>
                                                    <li>• AI-enhanced attack techniques</li>
                                                </ul>
                                            </div>

                                            <div class="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-6 border border-teal-200 dark:border-teal-800">
                                                <h3 class="text-lg font-bold text-teal-800 dark:text-teal-200 mb-4">
                                                    <i class="fas fa-balance-scale mr-2"></i>Regulatory Pressure
                                                </h3>
                                                <ul class="text-gray-700 dark:text-gray-200 space-y-2 text-sm">
                                                    <li>• HIPAA (1996) - Healthcare data protection</li>
                                                    <li>• SOX (2002) - Financial reporting controls</li>
                                                    <li>• GDPR (2018) - EU data privacy regulation</li>
                                                    <li>• CCPA (2020) - California consumer privacy</li>
                                                    <li>• Industry-specific compliance requirements</li>
                                                </ul>
                                            </div>

                                            <div class="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-6 border border-indigo-200 dark:border-indigo-800">
                                                <h3 class="text-lg font-bold text-indigo-800 dark:text-indigo-200 mb-4">
                                                    <i class="fas fa-dollar-sign mr-2"></i>Economic Impact
                                                </h3>
                                                <ul class="text-gray-700 dark:text-gray-200 space-y-2 text-sm">
                                                    <li>• Rising cost of data breaches</li>
                                                    <li>• Business disruption from cyber attacks</li>
                                                    <li>• Cyber insurance market growth</li>
                                                    <li>• Investment in security technologies</li>
                                                    <li>• Cost of regulatory non-compliance</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Vocabulary Section -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-book text-accent mr-3"></i>
                                            3. VOCABULARY SUMMARY
                                        </h2>

                                        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
                                            <div class="grid md:grid-cols-2 gap-6">
                                                <div>
                                                    <h3 class="font-bold text-gray-900 dark:text-white mb-3">Historical Terms</h3>
                                                    <div class="space-y-2 text-sm">
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">APT</span> <span class="text-gray-700 dark:text-gray-200">- Advanced Persistent Threat</span></div>
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">Worm</span> <span class="text-gray-700 dark:text-gray-200">- Self-replicating malware program</span></div>
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">SSL/TLS</span> <span class="text-gray-700 dark:text-gray-200">- Secure Sockets Layer/Transport Layer Security</span></div>
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">Zero-day</span> <span class="text-gray-700 dark:text-gray-200">- Previously unknown vulnerability</span></div>
                                                    </div>
                                                </div>
                                                <div>
                                                    <h3 class="font-bold text-gray-900 dark:text-white mb-3">Modern Concepts</h3>
                                                    <div class="space-y-2 text-sm">
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">Zero Trust</span> <span class="text-gray-700 dark:text-gray-200">- Never trust, always verify security model</span></div>
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">RaaS</span> <span class="text-gray-700 dark:text-gray-200">- Ransomware-as-a-Service</span></div>
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">SOAR</span> <span class="text-gray-700 dark:text-gray-200">- Security Orchestration, Automation & Response</span></div>
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">XDR</span> <span class="text-gray-700 dark:text-gray-200">- Extended Detection and Response</span></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Practice Questions -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-question-circle text-primary mr-3"></i>
                                            4. PRACTICE QUESTIONS
                                        </h2>

                                        <div class="space-y-4">
                                            <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border-l-4 border-blue-500">
                                                <h4 class="font-bold text-blue-800 dark:text-blue-200 mb-2">Question 1:</h4>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">Which malware was specifically designed to target industrial control systems?</p>
                                                <div class="space-y-1 text-sm text-gray-700 dark:text-gray-200">
                                                    <p>A) ILOVEYOU</p>
                                                    <p>B) Stuxnet</p>
                                                    <p>C) WannaCry</p>
                                                    <p>D) Melissa</p>
                                                </div>
                                                <div class="mt-3 p-3 bg-green-100 dark:bg-green-900/30 rounded text-sm">
                                                    <strong class="text-green-800 dark:text-green-200">Answer: B)</strong> <span class="text-gray-700 dark:text-gray-200">Stuxnet (2010) was the first known malware designed to target industrial control systems, specifically Iran's nuclear facilities.</span>
                                                </div>
                                            </div>

                                            <div class="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-6 border-l-4 border-purple-500">
                                                <h4 class="font-bold text-purple-800 dark:text-purple-200 mb-2">Question 2:</h4>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">What security architecture principle became mainstream in the 2020s?</p>
                                                <div class="space-y-1 text-sm text-gray-700 dark:text-gray-200">
                                                    <p>A) Defense in Depth</p>
                                                    <p>B) Perimeter Security</p>
                                                    <p>C) Zero Trust</p>
                                                    <p>D) Network Segmentation</p>
                                                </div>
                                                <div class="mt-3 p-3 bg-green-100 dark:bg-green-900/30 rounded text-sm">
                                                    <strong class="text-green-800 dark:text-green-200">Answer: C)</strong> <span class="text-gray-700 dark:text-gray-200">Zero Trust architecture, based on "never trust, always verify," became widely adopted in the 2020s.</span>
                                                </div>
                                            </div>

                                            <div class="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-6 border-l-4 border-orange-500">
                                                <h4 class="font-bold text-orange-800 dark:text-orange-200 mb-2">Question 3:</h4>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">Which event significantly accelerated remote work security challenges?</p>
                                                <div class="space-y-1 text-sm text-gray-700 dark:text-gray-200">
                                                    <p>A) 9/11 terrorist attacks</p>
                                                    <p>B) 2008 financial crisis</p>
                                                    <p>C) COVID-19 pandemic</p>
                                                    <p>D) Y2K bug</p>
                                                </div>
                                                <div class="mt-3 p-3 bg-green-100 dark:bg-green-900/30 rounded text-sm">
                                                    <strong class="text-green-800 dark:text-green-200">Answer: C)</strong> <span class="text-gray-700 dark:text-gray-200">The COVID-19 pandemic rapidly accelerated digital transformation and remote work, creating new security challenges.</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Action Buttons -->
                                    <div class="text-center mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                                        <div class="flex flex-col sm:flex-row gap-4 justify-center">
                                            <button class="btn-primary px-8 py-4 text-lg font-semibold" onclick="window.cyberSecHub.markModuleComplete('google', '1', '2')">
                                                <i class="fas fa-check mr-3"></i>Mark Complete
                                            </button>
                                            <button class="btn-secondary px-8 py-4 text-lg font-semibold" onclick="window.cyberSecHub.showPage('notes')">
                                                <i class="fas fa-sticky-note mr-3"></i>Take Notes
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `
                    },
                    3: {
                        title: "Protect Against Threats, Risks, and Vulnerabilities",
                        content: `
                            <div class="max-w-6xl mx-auto">
                                <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8">

                                    <!-- Header Section -->
                                    <div class="mb-8">
                                        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-4">🛡️ Protect Against Threats, Risks, and Vulnerabilities</h1>
                                        <p class="text-lg text-gray-700 dark:text-gray-100 leading-relaxed">
                                            This comprehensive module covers security frameworks, controls, CIA triad principles, NIST guidelines,
                                            compliance requirements, and security ethics. Learn to identify critical assets, implement robust
                                            frameworks, and make ethical decisions as a cybersecurity professional protecting organizations and people.
                                        </p>
                                    </div>

                                    <!-- Security Frameworks Deep Dive -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-shield-alt text-primary mr-3"></i>
                                            1. SECURITY FRAMEWORKS & CONTROLS - DEEP DIVE
                                        </h2>

                                        <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 mb-6">
                                            <h3 class="text-lg font-bold card-header mb-4">
                                                <i class="fas fa-sitemap mr-2"></i>Understanding the Security Ecosystem
                                            </h3>
                                            <div class="grid md:grid-cols-3 gap-6">
                                                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white mb-2">Security Frameworks</h4>
                                                    <p class="text-sm text-gray-700 dark:text-gray-200 mb-2">
                                                        Guidelines for building plans to mitigate risks and threats. Like architectural blueprints
                                                        for digital infrastructure protection.
                                                    </p>
                                                    <ul class="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                                                        <li>• NIST Cybersecurity Framework</li>
                                                        <li>• ISO 27001/27002</li>
                                                        <li>• COBIT for governance</li>
                                                        <li>• FAIR for risk quantification</li>
                                                    </ul>
                                                </div>
                                                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white mb-2">Security Controls</h4>
                                                    <p class="text-sm text-gray-700 dark:text-gray-200 mb-2">
                                                        Safeguards designed to reduce specific security risks - the actual locks,
                                                        alarms, and cameras of the digital world.
                                                    </p>
                                                    <ul class="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                                                        <li>• <strong>Technical:</strong> Firewalls, encryption, access control</li>
                                                        <li>• <strong>Administrative:</strong> Policies, procedures, training</li>
                                                        <li>• <strong>Physical:</strong> Door locks, guards, biometrics</li>
                                                    </ul>
                                                </div>
                                                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white mb-2">Security Lifecycle</h4>
                                                    <p class="text-sm text-gray-700 dark:text-gray-200 mb-2">
                                                        Continuously evolving policies and standards for managing organizational risks.
                                                    </p>
                                                    <ul class="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                                                        <li>• Plan → Implement</li>
                                                        <li>• Monitor → Review</li>
                                                        <li>• Improve → Repeat</li>
                                                        <li>• Adaptive to new threats</li>
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>

                                        <div class="grid md:grid-cols-2 gap-6">
                                            <div class="bg-green-50 dark:bg-green-900/20 rounded-xl p-6">
                                                <h3 class="text-lg font-bold card-header mb-4">
                                                    <i class="fas fa-hospital mr-2"></i>Real-World Scenario: Healthcare Startup
                                                </h3>
                                                <div class="space-y-3">
                                                    <div class="bg-white dark:bg-gray-800 p-3 rounded text-sm">
                                                        <strong>Week 1-2:</strong> Assessment Phase - Identify systems, document security measures, HIPAA gap analysis
                                                    </div>
                                                    <div class="bg-white dark:bg-gray-800 p-3 rounded text-sm">
                                                        <strong>Week 3-4:</strong> Planning Phase - Select frameworks (NIST CSF + HIPAA), create roadmap
                                                    </div>
                                                    <div class="bg-white dark:bg-gray-800 p-3 rounded text-sm">
                                                        <strong>Month 2-3:</strong> Implementation - Deploy controls, develop policies, train staff
                                                    </div>
                                                    <div class="bg-white dark:bg-gray-800 p-3 rounded text-sm">
                                                        <strong>Ongoing:</strong> Monitoring - Regular audits, incident drills, continuous education
                                                    </div>
                                                </div>
                                            </div>

                                            <div class="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-6">
                                                <h3 class="text-lg font-bold card-header mb-4">
                                                    <i class="fas fa-bullseye mr-2"></i>Four Core Framework Components
                                                </h3>
                                                <div class="space-y-3">
                                                    <div class="bg-white dark:bg-gray-800 p-3 rounded">
                                                        <h4 class="font-medium text-gray-900 dark:text-white text-sm mb-1">1. Identify & Document Security Goals</h4>
                                                        <p class="text-xs text-gray-600 dark:text-gray-400">Map data flows, conduct privacy impact assessments, create compliance roadmaps</p>
                                                    </div>
                                                    <div class="bg-white dark:bg-gray-800 p-3 rounded">
                                                        <h4 class="font-medium text-gray-900 dark:text-white text-sm mb-1">2. Set Achievement Guidelines</h4>
                                                        <p class="text-xs text-gray-600 dark:text-gray-400">Develop SOPs, decision trees, escalation paths, training materials</p>
                                                    </div>
                                                    <div class="bg-white dark:bg-gray-800 p-3 rounded">
                                                        <h4 class="font-medium text-gray-900 dark:text-white text-sm mb-1">3. Implement Strong Processes</h4>
                                                        <p class="text-xs text-gray-600 dark:text-gray-400">API endpoints, audit logging, cascade deletion, identity verification</p>
                                                    </div>
                                                    <div class="bg-white dark:bg-gray-800 p-3 rounded">
                                                        <h4 class="font-medium text-gray-900 dark:text-white text-sm mb-1">4. Monitor & Communicate Results</h4>
                                                        <p class="text-xs text-gray-600 dark:text-gray-400">Real-time alerts, compliance dashboards, board presentations</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Enhanced CIA Triad -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-triangle-exclamation text-accent mr-3"></i>
                                            2. CIA TRIAD - COMPREHENSIVE ANALYSIS
                                        </h2>

                                        <div class="grid md:grid-cols-3 gap-6 mb-6">
                                            <div class="bg-red-50 dark:bg-red-900/20 rounded-xl p-6 border-l-4 border-red-500">
                                                <div class="text-center mb-4">
                                                    <div class="w-16 h-16 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center mx-auto mb-3">
                                                        <i class="fas fa-eye-slash text-2xl text-red-600 dark:text-red-400"></i>
                                                    </div>
                                                    <h3 class="font-bold text-red-700 dark:text-red-300 text-lg">Confidentiality</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 text-sm mb-3 text-center">
                                                    Ensuring information is not disclosed to unauthorized individuals, entities, or processes.
                                                </p>
                                                <div class="space-y-2">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-xs">Data Classification:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• <strong>Public:</strong> Website, marketing materials</li>
                                                        <li>• <strong>Internal:</strong> Employee directories, policies</li>
                                                        <li>• <strong>Confidential:</strong> Financial reports, strategic plans</li>
                                                        <li>• <strong>Restricted:</strong> Trade secrets, customer PII</li>
                                                    </ul>
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-xs mt-2">Access Control Methods:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• MAC (Mandatory), DAC (Discretionary)</li>
                                                        <li>• RBAC (Role-Based), ABAC (Attribute-Based)</li>
                                                        <li>• Encryption: AES-256 (rest), TLS 1.3 (transit)</li>
                                                    </ul>
                                                </div>
                                            </div>

                                            <div class="bg-green-50 dark:bg-green-900/20 rounded-xl p-6 border-l-4 border-green-500">
                                                <div class="text-center mb-4">
                                                    <div class="w-16 h-16 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mx-auto mb-3">
                                                        <i class="fas fa-check-double text-2xl text-green-600 dark:text-green-400"></i>
                                                    </div>
                                                    <h3 class="font-bold text-green-700 dark:text-green-300 text-lg">Integrity</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 text-sm mb-3 text-center">
                                                    Maintaining accuracy and completeness of data over its entire lifecycle.
                                                </p>
                                                <div class="space-y-2">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-xs">Verification Methods:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• <strong>Hashing:</strong> SHA-256, SHA-3 checksums</li>
                                                        <li>• <strong>Digital Signatures:</strong> PKI, certificates</li>
                                                        <li>• <strong>Version Control:</strong> Git, audit trails</li>
                                                        <li>• <strong>Input Validation:</strong> Sanitization, format checking</li>
                                                    </ul>
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-xs mt-2">Banking Transaction Example:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• Hash transaction details + timestamp</li>
                                                        <li>• Dual control: Two-factor authentication</li>
                                                        <li>• Atomic operation: Both debit/credit or neither</li>
                                                    </ul>
                                                </div>
                                            </div>

                                            <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border-l-4 border-blue-500">
                                                <div class="text-center mb-4">
                                                    <div class="w-16 h-16 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center mx-auto mb-3">
                                                        <i class="fas fa-server text-2xl text-blue-600 dark:text-blue-400"></i>
                                                    </div>
                                                    <h3 class="font-bold text-blue-700 dark:text-blue-300 text-lg">Availability</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 text-sm mb-3 text-center">
                                                    Ensuring timely and reliable access to information when needed.
                                                </p>
                                                <div class="space-y-2">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-xs">Availability Strategies:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• <strong>Hardware:</strong> RAID, redundant power, multiple paths</li>
                                                        <li>• <strong>Data Centers:</strong> Geographic distribution, hot/warm/cold sites</li>
                                                        <li>• <strong>Services:</strong> Load balancing, clustering, failover</li>
                                                    </ul>
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-xs mt-2">SLA Examples:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• Critical: 99.99% (52 min/year downtime)</li>
                                                        <li>• Important: 99.9% (8.76 hours/year)</li>
                                                        <li>• Standard: 99% (3.65 days/year)</li>
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>

                                        <div class="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-6">
                                            <h3 class="text-lg font-bold card-header mb-4">
                                                <i class="fas fa-chart-bar mr-2"></i>Asset Valuation Framework
                                            </h3>
                                            <div class="grid md:grid-cols-4 gap-4">
                                                <div class="bg-white dark:bg-gray-800 p-3 rounded">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Information Assets</h4>
                                                    <ul class="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                                                        <li>• Customer databases ($10M)</li>
                                                        <li>• Intellectual property ($50M R&D)</li>
                                                        <li>• Employee records ($100K/violation)</li>
                                                    </ul>
                                                </div>
                                                <div class="bg-white dark:bg-gray-800 p-3 rounded">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Physical Assets</h4>
                                                    <ul class="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                                                        <li>• Servers/networking ($2M)</li>
                                                        <li>• Facilities ($10M security infra)</li>
                                                        <li>• Backup media ($500K storage)</li>
                                                    </ul>
                                                </div>
                                                <div class="bg-white dark:bg-gray-800 p-3 rounded">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Software Assets</h4>
                                                    <ul class="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                                                        <li>• Licensed apps ($500K annual)</li>
                                                        <li>• Custom systems (5k hours)</li>
                                                        <li>• Security tools ($200K annual)</li>
                                                    </ul>
                                                </div>
                                                <div class="bg-white dark:bg-gray-800 p-3 rounded">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Intangible Assets</h4>
                                                    <ul class="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                                                        <li>• Reputation ($100M brand)</li>
                                                        <li>• Customer trust (lifetime value)</li>
                                                        <li>• Regulatory standing ($5M fines)</li>
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- NIST Framework -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-cogs text-warning mr-3"></i>
                                            3. NIST CYBERSECURITY FRAMEWORK - COMPLETE GUIDE
                                        </h2>

                                        <div class="grid md:grid-cols-5 gap-4 mb-6">
                                            <div class="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-4 text-center">
                                                <div class="w-12 h-12 bg-indigo-100 dark:bg-indigo-800 rounded-full flex items-center justify-center mx-auto mb-3">
                                                    <i class="fas fa-search text-indigo-600 dark:text-indigo-300"></i>
                                                </div>
                                                <h3 class="font-bold card-header text-sm mb-2">IDENTIFY</h3>
                                                <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                    <li>• Asset Management</li>
                                                    <li>• Business Environment</li>
                                                    <li>• Governance</li>
                                                    <li>• Risk Assessment</li>
                                                </ul>
                                            </div>
                                            <div class="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center">
                                                <div class="w-12 h-12 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mx-auto mb-3">
                                                    <i class="fas fa-shield-alt text-green-600 dark:text-green-300"></i>
                                                </div>
                                                <h3 class="font-bold card-header text-sm mb-2">PROTECT</h3>
                                                <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                    <li>• Identity Management</li>
                                                    <li>• Awareness Training</li>
                                                    <li>• Data Security</li>
                                                    <li>• Protective Technology</li>
                                                </ul>
                                            </div>
                                            <div class="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4 text-center">
                                                <div class="w-12 h-12 bg-yellow-100 dark:bg-yellow-800 rounded-full flex items-center justify-center mx-auto mb-3">
                                                    <i class="fas fa-eye text-yellow-600 dark:text-yellow-300"></i>
                                                </div>
                                                <h3 class="font-bold card-header text-sm mb-2">DETECT</h3>
                                                <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                    <li>• Anomalies & Events</li>
                                                    <li>• Continuous Monitoring</li>
                                                    <li>• Detection Processes</li>
                                                </ul>
                                            </div>
                                            <div class="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4 text-center">
                                                <div class="w-12 h-12 bg-orange-100 dark:bg-orange-800 rounded-full flex items-center justify-center mx-auto mb-3">
                                                    <i class="fas fa-bolt text-orange-600 dark:text-orange-300"></i>
                                                </div>
                                                <h3 class="font-bold card-header text-sm mb-2">RESPOND</h3>
                                                <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                    <li>• Response Planning</li>
                                                    <li>• Communications</li>
                                                    <li>• Analysis & Mitigation</li>
                                                    <li>• Improvements</li>
                                                </ul>
                                            </div>
                                            <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-center">
                                                <div class="w-12 h-12 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center mx-auto mb-3">
                                                    <i class="fas fa-undo text-blue-600 dark:text-blue-300"></i>
                                                </div>
                                                <h3 class="font-bold card-header text-sm mb-2">RECOVER</h3>
                                                <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                    <li>• Recovery Planning</li>
                                                    <li>• Improvements</li>
                                                    <li>• Communications</li>
                                                </ul>
                                            </div>
                                        </div>

                                        <div class="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-6">
                                            <h3 class="text-lg font-bold card-header mb-4">
                                                <i class="fas fa-layer-group mr-2"></i>Implementation Tiers (Organizational Maturity)
                                            </h3>
                                            <div class="grid md:grid-cols-4 gap-4">
                                                <div class="bg-white dark:bg-gray-800 p-4 rounded border-l-4 border-red-400">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Tier 1: Partial</h4>
                                                    <ul class="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                                                        <li>• Ad-hoc, reactive approach</li>
                                                        <li>• Limited risk awareness</li>
                                                        <li>• Irregular processes</li>
                                                        <li>• Example: Startup with basic AV</li>
                                                    </ul>
                                                </div>
                                                <div class="bg-white dark:bg-gray-800 p-4 rounded border-l-4 border-yellow-400">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Tier 2: Risk Informed</h4>
                                                    <ul class="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                                                        <li>• Risk-aware but not org-wide</li>
                                                        <li>• Some processes established</li>
                                                        <li>• Limited information sharing</li>
                                                        <li>• Example: Growing company with policies</li>
                                                    </ul>
                                                </div>
                                                <div class="bg-white dark:bg-gray-800 p-4 rounded border-l-4 border-blue-400">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Tier 3: Repeatable</h4>
                                                    <ul class="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                                                        <li>• Formal risk management</li>
                                                        <li>• Organization-wide approach</li>
                                                        <li>• Regular updates to practices</li>
                                                        <li>• Example: Established company + SOC</li>
                                                    </ul>
                                                </div>
                                                <div class="bg-white dark:bg-gray-800 p-4 rounded border-l-4 border-green-400">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Tier 4: Adaptive</h4>
                                                    <ul class="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                                                        <li>• Continuous improvement</li>
                                                        <li>• Advanced cybersecurity tech</li>
                                                        <li>• Predictive indicators</li>
                                                        <li>• Example: Fortune 500 + threat intel</li>
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Comprehensive Compliance -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-certificate text-primary mr-3"></i>
                                            4. COMPREHENSIVE COMPLIANCE GUIDE
                                        </h2>

                                        <div class="grid md:grid-cols-2 gap-6 mb-6">
                                            <div class="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-6">
                                                <h3 class="text-lg font-bold card-header mb-4">
                                                    <i class="fas fa-european-union mr-2"></i>GDPR - Complete Implementation
                                                </h3>
                                                <div class="space-y-3">
                                                    <div>
                                                        <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Six Lawful Bases for Processing:</h4>
                                                        <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                            <li>• <strong>Consent:</strong> Explicit, informed, revocable</li>
                                                            <li>• <strong>Contract:</strong> Necessary for performance</li>
                                                            <li>• <strong>Legal obligation:</strong> Required by law</li>
                                                            <li>• <strong>Vital interests:</strong> Life or death situations</li>
                                                            <li>• <strong>Public task:</strong> Official authority</li>
                                                            <li>• <strong>Legitimate interests:</strong> Balanced against rights</li>
                                                        </ul>
                                                    </div>
                                                    <div>
                                                        <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Breach Notification Timeline:</h4>
                                                        <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                            <li>• T+0: Breach discovered</li>
                                                            <li>• T+24h: Determine if notification required</li>
                                                            <li>• T+72h: DEADLINE - Notify supervisory authority</li>
                                                            <li>• Immediate: Notify individuals if high risk</li>
                                                        </ul>
                                                    </div>
                                                </div>
                                            </div>

                                            <div class="bg-green-50 dark:bg-green-900/20 rounded-xl p-6">
                                                <h3 class="text-lg font-bold card-header mb-4">
                                                    <i class="fas fa-heartbeat mr-2"></i>HIPAA - Healthcare Security
                                                </h3>
                                                <div class="space-y-3">
                                                    <div>
                                                        <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Administrative Safeguards (§164.308):</h4>
                                                        <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                            <li>• Security Officer designation</li>
                                                            <li>• Workforce training (annual minimum)</li>
                                                            <li>• Access management (unique user IDs)</li>
                                                            <li>• Incident response (6 key phases)</li>
                                                        </ul>
                                                    </div>
                                                    <div>
                                                        <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Technical Safeguards (§164.312):</h4>
                                                        <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                            <li>• Strong passwords (12+ chars, 90-day rotation)</li>
                                                            <li>• MFA for remote access</li>
                                                            <li>• Audit logs (6-year retention minimum)</li>
                                                            <li>• TLS 1.2+ for transmission</li>
                                                        </ul>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6">
                                            <h3 class="text-lg font-bold card-header mb-4">
                                                <i class="fas fa-credit-card mr-2"></i>PCI DSS - Payment Card Security (12 Requirements)
                                            </h3>
                                            <div class="grid md:grid-cols-3 gap-4">
                                                <div>
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Build & Maintain Secure Networks:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• 1. Firewall configuration (deny all default)</li>
                                                        <li>• 2. Change vendor defaults (all passwords)</li>
                                                    </ul>
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2 mt-3">Protect Cardholder Data:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• 3. Minimize storage (business justification)</li>
                                                        <li>• 4. Encrypted transmission (TLS 1.2+)</li>
                                                    </ul>
                                                </div>
                                                <div>
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Vulnerability Management:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• 5. Anti-virus (daily updates)</li>
                                                        <li>• 6. Secure development (code reviews)</li>
                                                    </ul>
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2 mt-3">Access Control:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• 7. Business need-to-know (least privilege)</li>
                                                        <li>• 8. Unique IDs (no shared accounts)</li>
                                                        <li>• 9. Physical access (badge systems)</li>
                                                    </ul>
                                                </div>
                                                <div>
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Monitoring & Testing:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• 10. Logging (1-year retention online)</li>
                                                        <li>• 11. Security testing (quarterly scans)</li>
                                                    </ul>
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2 mt-3">Security Policies:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• 12. Information security policy (annual review)</li>
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Security Ethics -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-balance-scale text-accent mr-3"></i>
                                            5. SECURITY ETHICS - PROFESSIONAL STANDARDS
                                        </h2>

                                        <div class="grid md:grid-cols-2 gap-6 mb-6">
                                            <div class="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-6">
                                                <h3 class="text-lg font-bold card-header mb-4">
                                                    <i class="fas fa-gavel mr-2"></i>Professional Codes of Ethics
                                                </h3>
                                                <div class="space-y-3">
                                                    <div>
                                                        <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">ISC² Code (CISSP):</h4>
                                                        <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                            <li>• Protect society, commonwealth, infrastructure</li>
                                                            <li>• Act honorably, honestly, justly, responsibly</li>
                                                            <li>• Provide diligent, competent service</li>
                                                            <li>• Advance and protect the profession</li>
                                                        </ul>
                                                    </div>
                                                    <div>
                                                        <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">The EICAR Model:</h4>
                                                        <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                            <li>• <strong>E</strong>valuate the situation</li>
                                                            <li>• <strong>I</strong>dentify stakeholders and impacts</li>
                                                            <li>• <strong>C</strong>onsider alternatives</li>
                                                            <li>• <strong>A</strong>ct with integrity</li>
                                                            <li>• <strong>R</strong>eview outcomes</li>
                                                        </ul>
                                                    </div>
                                                </div>
                                            </div>

                                            <div class="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-6">
                                                <h3 class="text-lg font-bold card-header mb-4">
                                                    <i class="fas fa-exclamation-triangle mr-2"></i>Common Ethical Dilemmas
                                                </h3>
                                                <div class="space-y-3">
                                                    <div class="bg-white dark:bg-gray-800 p-3 rounded">
                                                        <h4 class="font-medium text-gray-900 dark:text-white text-sm mb-1">Vulnerability Disclosure</h4>
                                                        <p class="text-xs text-gray-600 dark:text-gray-400">Found critical vulnerability in competitor's product → Responsible disclosure (90 days)</p>
                                                    </div>
                                                    <div class="bg-white dark:bg-gray-800 p-3 rounded">
                                                        <h4 class="font-medium text-gray-900 dark:text-white text-sm mb-1">Personal Device Monitoring</h4>
                                                        <p class="text-xs text-gray-600 dark:text-gray-400">Company wants to monitor personal devices → Explicit consent, BYOD policy with boundaries</p>
                                                    </div>
                                                    <div class="bg-white dark:bg-gray-800 p-3 rounded">
                                                        <h4 class="font-medium text-gray-900 dark:text-white text-sm mb-1">Insider Threat Detection</h4>
                                                        <p class="text-xs text-gray-600 dark:text-gray-400">Monitoring employees vs. trust → Transparent policies, focus on anomalies not individuals</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div class="bg-red-50 dark:bg-red-900/20 rounded-xl p-6">
                                            <h3 class="text-lg font-bold card-header mb-4">
                                                <i class="fas fa-shield-virus mr-2"></i>Counterattacks - Legal Framework
                                            </h3>
                                            <div class="grid md:grid-cols-3 gap-4">
                                                <div>
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">U.S. Federal Laws Prohibiting:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• <strong>CFAA:</strong> Unauthorized computer access (up to 20 years imprisonment)</li>
                                                        <li>• <strong>ECPA:</strong> Interception of electronic communications</li>
                                                        <li>• <strong>DMCA:</strong> Anti-circumvention provisions</li>
                                                    </ul>
                                                </div>
                                                <div>
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Why Organizations Want to (But Shouldn't):</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• Ransomware: Hack back for keys (illegal)</li>
                                                        <li>• DDoS: Attack attacking servers (may hit innocents)</li>
                                                        <li>• Data theft: Retrieve stolen data (no guarantee)</li>
                                                    </ul>
                                                </div>
                                                <div>
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Legal Active Defense:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• Honeypots and honeynets</li>
                                                        <li>• Threat intelligence sharing (ISACs)</li>
                                                        <li>• Deception technologies</li>
                                                        <li>• Legal remedies (civil lawsuits)</li>
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Vocabulary Section -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-book text-accent mr-3"></i>
                                            6. COMPREHENSIVE VOCABULARY
                                        </h2>

                                        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
                                            <div class="grid md:grid-cols-3 gap-6">
                                                <div>
                                                    <h3 class="font-bold text-gray-900 dark:text-white mb-3">Framework Terms</h3>
                                                    <div class="space-y-2 text-sm">
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">Security Framework</span> <span class="text-gray-700 dark:text-gray-200">- Guidelines for building security plans</span></div>
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">Security Controls</span> <span class="text-gray-700 dark:text-gray-200">- Safeguards to reduce specific risks</span></div>
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">Defense in Depth</span> <span class="text-gray-700 dark:text-gray-200">- Layered security approach</span></div>
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">Risk Appetite</span> <span class="text-gray-700 dark:text-gray-200">- Amount of risk organization accepts</span></div>
                                                    </div>
                                                </div>
                                                <div>
                                                    <h3 class="font-bold text-gray-900 dark:text-white mb-3">Compliance Terms</h3>
                                                    <div class="space-y-2 text-sm">
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">Data Controller</span> <span class="text-gray-700 dark:text-gray-200">- Entity determining processing purposes</span></div>
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">Data Processor</span> <span class="text-gray-700 dark:text-gray-200">- Entity processing on behalf of controller</span></div>
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">Privacy by Design</span> <span class="text-gray-700 dark:text-gray-200">- Build privacy into systems from start</span></div>
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">PIA</span> <span class="text-gray-700 dark:text-gray-200">- Privacy Impact Assessment</span></div>
                                                    </div>
                                                </div>
                                                <div>
                                                    <h3 class="font-bold text-gray-900 dark:text-white mb-3">Advanced Terms</h3>
                                                    <div class="space-y-2 text-sm">
                                                        <div><span class="bg-purple-100 dark:bg-purple-900 px-2 py-1 rounded text-purple-800 dark:text-purple-200 font-medium">Due Care</span> <span class="text-gray-700 dark:text-gray-200">- Reasonable care level</span></div>
                                                        <div><span class="bg-purple-100 dark:bg-purple-900 px-2 py-1 rounded text-purple-800 dark:text-purple-200 font-medium">Due Diligence</span> <span class="text-gray-700 dark:text-gray-200">- Thorough risk assessment</span></div>
                                                        <div><span class="bg-purple-100 dark:bg-purple-900 px-2 py-1 rounded text-purple-800 dark:text-purple-200 font-medium">Zero Trust</span> <span class="text-gray-700 dark:text-gray-200">- Never trust, always verify</span></div>
                                                        <div><span class="bg-purple-100 dark:bg-purple-900 px-2 py-1 rounded text-purple-800 dark:text-purple-200 font-medium">Threat Modeling</span> <span class="text-gray-700 dark:text-gray-200">- Structured threat identification</span></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Advanced Practice Questions -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-question-circle text-primary mr-3"></i>
                                            7. ADVANCED PRACTICE QUESTIONS
                                        </h2>

                                        <div class="space-y-4">
                                            <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border-l-4 border-blue-500">
                                                <h4 class="font-bold card-header mb-2">Complex Scenario 1:</h4>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">Your healthcare startup processes EU citizen data and accepts credit cards. Design a unified compliance approach covering GDPR, HIPAA, and PCI DSS requirements.</p>
                                                <div class="mt-3 p-3 bg-green-100 dark:bg-green-900/30 rounded text-sm">
                                                    <strong class="text-green-800 dark:text-green-200">Solution Approach:</strong> <span class="text-gray-700 dark:text-gray-200">Start with NIST CSF as baseline framework, then layer GDPR (data processing), HIPAA (health data), and PCI DSS (payment cards). Use data classification to apply appropriate controls. Implement privacy by design and conduct regular DPIAs.</span>
                                                </div>
                                            </div>

                                            <div class="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-6 border-l-4 border-purple-500">
                                                <h4 class="font-bold card-header mb-2">Ethical Dilemma:</h4>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">The CEO asks you to secretly monitor the CFO who is suspected of insider trading. How do you proceed using the EICAR ethical decision-making model?</p>
                                                <div class="mt-3 p-3 bg-green-100 dark:bg-green-900/30 rounded text-sm">
                                                    <strong class="text-green-800 dark:text-green-200">EICAR Analysis:</strong> <span class="text-gray-700 dark:text-gray-200">Evaluate (potential legal violation, privacy concerns), Identify (CEO, CFO, employees, shareholders affected), Consider (legal channels, HR involvement, board notification), Act (decline secretly, suggest proper procedures), Review (document decision, escalate if pressured).</span>
                                                </div>
                                            </div>

                                            <div class="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-6 border-l-4 border-orange-500">
                                                <h4 class="font-bold card-header mb-2">Framework Integration:</h4>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">Explain how the five NIST CSF functions apply to a cloud storage service handling customer data.</p>
                                                <div class="mt-3 p-3 bg-green-100 dark:bg-green-900/30 rounded text-sm">
                                                    <strong class="text-green-800 dark:text-green-200">Application:</strong> <span class="text-gray-700 dark:text-gray-200">IDENTIFY (data classification, asset inventory), PROTECT (encryption, access controls, backup), DETECT (monitoring, anomaly detection), RESPOND (incident plans, communications), RECOVER (restoration procedures, lessons learned). Each function has specific cloud considerations like shared responsibility models.</span>
                                                </div>
                                            </div>

                                            <div class="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-6 border-l-4 border-teal-500">
                                                <h4 class="font-bold card-header mb-2">Risk Assessment:</h4>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">Calculate the risk-based control investment for protecting a customer database valued at $15M with high threat likelihood and medium vulnerability.</p>
                                                <div class="mt-3 p-3 bg-green-100 dark:bg-green-900/30 rounded text-sm">
                                                    <strong class="text-green-800 dark:text-green-200">Risk Calculation:</strong> <span class="text-gray-700 dark:text-gray-200">Risk = Threat (High) × Vulnerability (Medium) × Impact ($15M) = High Risk. For high-value assets ($10M+), implement maximum controls: multiple layers including encryption, access controls, monitoring, DLP, backup, and incident response. Investment should be 3-5% of asset value annually ($450K-$750K).</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Key Takeaways -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-key text-warning mr-3"></i>
                                            8. KEY TAKEAWAYS & STRATEGIC UNDERSTANDING
                                        </h2>

                                        <div class="grid md:grid-cols-3 gap-6">
                                            <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6">
                                                <h3 class="text-lg font-bold card-header mb-4">Strategic Understanding</h3>
                                                <ul class="text-sm text-gray-700 dark:text-gray-200 space-y-2">
                                                    <li>• <strong>Frameworks are Living Documents:</strong> Must evolve with threats and business needs</li>
                                                    <li>• <strong>Compliance ≠ Security:</strong> Meeting compliance is minimum, not sufficient</li>
                                                    <li>• <strong>Ethics Guide Decisions:</strong> When policies unclear, ethics provide direction</li>
                                                    <li>• <strong>Risk-Based Approach:</strong> Perfect security impossible; prioritize by risk</li>
                                                </ul>
                                            </div>
                                            <div class="bg-green-50 dark:bg-green-900/20 rounded-xl p-6">
                                                <h3 class="text-lg font-bold card-header mb-4">Operational Excellence</h3>
                                                <ul class="text-sm text-gray-700 dark:text-gray-200 space-y-2">
                                                    <li>• <strong>Document Everything:</strong> Decisions, changes, incidents, rationales</li>
                                                    <li>• <strong>Test Regularly:</strong> Controls, procedures, backups, responses</li>
                                                    <li>• <strong>Train Continuously:</strong> Threats evolve, so must knowledge</li>
                                                    <li>• <strong>Monitor Constantly:</strong> Real-time awareness enables rapid response</li>
                                                </ul>
                                            </div>
                                            <div class="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-6">
                                                <h3 class="text-lg font-bold card-header mb-4">Professional Development</h3>
                                                <ul class="text-sm text-gray-700 dark:text-gray-200 space-y-2">
                                                    <li>• <strong>Stay Current:</strong> Laws, threats, technologies change rapidly</li>
                                                    <li>• <strong>Network Actively:</strong> Professional connections provide support</li>
                                                    <li>• <strong>Practice Ethics:</strong> Every decision shapes reputation</li>
                                                    <li>• <strong>Learn from Failures:</strong> Incidents teach valuable lessons</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Action Buttons -->
                                    <div class="text-center mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                                        <div class="flex flex-col sm:flex-row gap-4 justify-center">
                                            <button class="btn-primary px-8 py-4 text-lg font-semibold" onclick="window.cyberSecHub.markModuleComplete('google', '1', '3')">
                                                <i class="fas fa-check mr-3"></i>Mark Complete
                                            </button>
                                            <button class="btn-secondary px-8 py-4 text-lg font-semibold" onclick="window.cyberSecHub.showPage('notes')">
                                                <i class="fas fa-sticky-note mr-3"></i>Take Notes
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `
                    }
                }
            }
        };

        // Fix: Remove orphaned content from old Module 4
        /*
                                <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8">

                                    <!-- Header Section -->
                                    <div class="mb-8">
                                        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-4">🔐 Core Security Concepts & Fundamentals</h1>
                                        <p class="text-lg text-gray-700 dark:text-gray-100 leading-relaxed">
                                            Master the foundational concepts that underpin all cybersecurity practices. These core principles
                                            form the bedrock of security thinking and are essential for every cybersecurity professional to
                                            understand deeply and apply consistently across all security domains.
                                        </p>
                                    </div>

                                    <!-- Enhanced CIA Triad -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-triangle-exclamation text-primary mr-3"></i>
                                            1. THE CIA TRIAD - FOUNDATIONAL PRINCIPLES
                                        </h2>

                                        <div class="grid md:grid-cols-3 gap-6 mb-6">
                                            <div class="bg-red-50 dark:bg-red-900/20 rounded-xl p-6 border-l-4 border-red-500">
                                                <div class="text-center mb-4">
                                                    <div class="w-20 h-20 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                                        <i class="fas fa-eye-slash text-3xl text-red-600 dark:text-red-400"></i>
                                                    </div>
                                                    <h3 class="font-bold text-red-700 dark:text-red-300 text-xl mb-2">Confidentiality</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 text-sm mb-4 text-center">
                                                    Protecting information from unauthorized disclosure and ensuring data privacy.
                                                </p>

                                                <div class="space-y-3">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm">Implementation Methods:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• <strong>Encryption:</strong> AES, RSA, TLS/SSL protocols</li>
                                                        <li>• <strong>Access Controls:</strong> RBAC, MAC, DAC systems</li>
                                                        <li>• <strong>Data Classification:</strong> Public, internal, confidential, restricted</li>
                                                        <li>• <strong>Physical Security:</strong> Locked facilities, clean desk policies</li>
                                                        <li>• <strong>Network Security:</strong> VPNs, secure channels</li>
                                                    </ul>

                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mt-3">Common Threats:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• Data breaches and unauthorized access</li>
                                                        <li>• Social engineering and insider threats</li>
                                                        <li>• Eavesdropping and packet sniffing</li>
                                                        <li>• Weak encryption or poor key management</li>
                                                    </ul>
                                                </div>
                                            </div>

                                            <div class="bg-green-50 dark:bg-green-900/20 rounded-xl p-6 border-l-4 border-green-500">
                                                <div class="text-center mb-4">
                                                    <div class="w-20 h-20 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                                        <i class="fas fa-check-double text-3xl text-green-600 dark:text-green-400"></i>
                                                    </div>
                                                    <h3 class="font-bold text-green-700 dark:text-green-300 text-xl mb-2">Integrity</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 text-sm mb-4 text-center">
                                                    Ensuring data accuracy, completeness, and preventing unauthorized modifications.
                                                </p>

                                                <div class="space-y-3">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm">Implementation Methods:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• <strong>Hash Functions:</strong> SHA-256, MD5 checksums</li>
                                                        <li>• <strong>Digital Signatures:</strong> PKI, certificate authorities</li>
                                                        <li>• <strong>Version Control:</strong> Git, audit trails, change logs</li>
                                                        <li>• <strong>Input Validation:</strong> Sanitization, format checking</li>
                                                        <li>• <strong>Database Controls:</strong> Constraints, referential integrity</li>
                                                    </ul>

                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mt-3">Common Threats:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• Malware and virus infections</li>
                                                        <li>• Man-in-the-middle attacks</li>
                                                        <li>• SQL injection and code injection</li>
                                                        <li>• Unauthorized modifications and tampering</li>
                                                    </ul>
                                                </div>
                                            </div>

                                            <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border-l-4 border-blue-500">
                                                <div class="text-center mb-4">
                                                    <div class="w-20 h-20 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                                        <i class="fas fa-server text-3xl text-blue-600 dark:text-blue-400"></i>
                                                    </div>
                                                    <h3 class="font-bold text-blue-700 dark:text-blue-300 text-xl mb-2">Availability</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 text-sm mb-4 text-center">
                                                    Ensuring systems and data are accessible when needed by authorized users.
                                                </p>

                                                <div class="space-y-3">
                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm">Implementation Methods:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• <strong>Redundancy:</strong> RAID, clustering, failover systems</li>
                                                        <li>• <strong>Load Balancing:</strong> Distribute traffic, prevent overload</li>
                                                        <li>• <strong>Backup Systems:</strong> Regular backups, disaster recovery</li>
                                                        <li>• <strong>Monitoring:</strong> Uptime monitoring, performance metrics</li>
                                                        <li>• <strong>Maintenance:</strong> Regular updates, capacity planning</li>
                                                    </ul>

                                                    <h4 class="font-semibold text-gray-900 dark:text-white text-sm mt-3">Common Threats:</h4>
                                                    <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                        <li>• DDoS attacks and traffic flooding</li>
                                                        <li>• Hardware failures and system crashes</li>
                                                        <li>• Natural disasters and power outages</li>
                                                        <li>• Poor capacity planning and resource exhaustion</li>
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- AAA Framework -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-user-shield text-accent mr-3"></i>
                                            2. AAA FRAMEWORK - ACCESS CONTROL FUNDAMENTALS
                                        </h2>

                                        <div class="grid md:grid-cols-3 gap-6">
                                            <div class="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-6">
                                                <div class="flex items-center mb-4">
                                                    <div class="w-12 h-12 bg-purple-100 dark:bg-purple-800 rounded-full flex items-center justify-center mr-4">
                                                        <i class="fas fa-user-check text-purple-600 dark:text-purple-300"></i>
                                                    </div>
                                                    <h3 class="font-bold text-purple-800 dark:text-purple-200 text-lg">Authentication</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3 text-sm">
                                                    Verifying the identity of users, devices, and systems.
                                                </p>
                                                <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                    <li>• <strong>Something you know:</strong> Passwords, PINs, passphrases</li>
                                                    <li>• <strong>Something you have:</strong> Smart cards, tokens, mobile devices</li>
                                                    <li>• <strong>Something you are:</strong> Biometrics (fingerprints, face, iris)</li>
                                                    <li>• <strong>Multi-factor Authentication (MFA):</strong> Combining multiple factors</li>
                                                    <li>• <strong>Single Sign-On (SSO):</strong> SAML, OAuth, OpenID Connect</li>
                                                </ul>
                                            </div>

                                            <div class="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-6">
                                                <div class="flex items-center mb-4">
                                                    <div class="w-12 h-12 bg-indigo-100 dark:bg-indigo-800 rounded-full flex items-center justify-center mr-4">
                                                        <i class="fas fa-key text-indigo-600 dark:text-indigo-300"></i>
                                                    </div>
                                                    <h3 class="font-bold text-indigo-800 dark:text-indigo-200 text-lg">Authorization</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3 text-sm">
                                                    Determining what authenticated users can access and do.
                                                </p>
                                                <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                    <li>• <strong>Role-Based Access Control (RBAC):</strong> Access based on roles</li>
                                                    <li>• <strong>Attribute-Based Access Control (ABAC):</strong> Policy-driven access</li>
                                                    <li>• <strong>Discretionary Access Control (DAC):</strong> Owner-controlled access</li>
                                                    <li>• <strong>Mandatory Access Control (MAC):</strong> System-enforced access</li>
                                                    <li>• <strong>Least Privilege:</strong> Minimum necessary access rights</li>
                                                </ul>
                                            </div>

                                            <div class="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-6">
                                                <div class="flex items-center mb-4">
                                                    <div class="w-12 h-12 bg-teal-100 dark:bg-teal-800 rounded-full flex items-center justify-center mr-4">
                                                        <i class="fas fa-clipboard-list text-teal-600 dark:text-teal-300"></i>
                                                    </div>
                                                    <h3 class="font-bold text-teal-800 dark:text-teal-200 text-lg">Accounting</h3>
                                                </div>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3 text-sm">
                                                    Tracking and recording user activities and resource usage.
                                                </p>
                                                <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                    <li>• <strong>Audit Logs:</strong> Recording access attempts and actions</li>
                                                    <li>• <strong>Session Tracking:</strong> Monitoring user sessions and duration</li>
                                                    <li>• <strong>Resource Usage:</strong> Tracking bandwidth, storage, CPU</li>
                                                    <li>• <strong>Compliance Reporting:</strong> Generating required audit reports</li>
                                                    <li>• <strong>Forensic Analysis:</strong> Investigating security incidents</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Security Models -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-sitemap text-warning mr-3"></i>
                                            3. SECURITY MODELS & ARCHITECTURE PATTERNS
                                        </h2>

                                        <div class="grid md:grid-cols-2 gap-6">
                                            <div class="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-6">
                                                <h3 class="text-lg font-bold text-orange-800 dark:text-orange-200 mb-4">
                                                    <i class="fas fa-layer-group mr-2"></i>Defense in Depth Model
                                                </h3>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3 text-sm">
                                                    Multiple layers of security controls providing overlapping protection.
                                                </p>
                                                <div class="space-y-2">
                                                    <div class="bg-white dark:bg-gray-800 p-2 rounded text-xs">
                                                        <strong>Layer 1:</strong> Physical Security (locks, guards, cameras)
                                                    </div>
                                                    <div class="bg-white dark:bg-gray-800 p-2 rounded text-xs">
                                                        <strong>Layer 2:</strong> Network Security (firewalls, IDS/IPS)
                                                    </div>
                                                    <div class="bg-white dark:bg-gray-800 p-2 rounded text-xs">
                                                        <strong>Layer 3:</strong> Endpoint Security (antivirus, EDR)
                                                    </div>
                                                    <div class="bg-white dark:bg-gray-800 p-2 rounded text-xs">
                                                        <strong>Layer 4:</strong> Application Security (WAF, code reviews)
                                                    </div>
                                                    <div class="bg-white dark:bg-gray-800 p-2 rounded text-xs">
                                                        <strong>Layer 5:</strong> Data Security (encryption, DLP)
                                                    </div>
                                                </div>
                                            </div>

                                            <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6">
                                                <h3 class="text-lg font-bold text-blue-800 dark:text-blue-200 mb-4">
                                                    <i class="fas fa-shield-virus mr-2"></i>Bell-LaPadula & Biba Models
                                                </h3>
                                                <div class="space-y-4">
                                                    <div>
                                                        <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Bell-LaPadula (Confidentiality)</h4>
                                                        <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                            <li>• <strong>No Read Up:</strong> Cannot read higher classification levels</li>
                                                            <li>• <strong>No Write Down:</strong> Cannot write to lower classification levels</li>
                                                            <li>• Used in military and government systems</li>
                                                        </ul>
                                                    </div>
                                                    <div>
                                                        <h4 class="font-semibold text-gray-900 dark:text-white text-sm mb-2">Biba Model (Integrity)</h4>
                                                        <ul class="text-xs text-gray-700 dark:text-gray-200 space-y-1">
                                                            <li>• <strong>No Read Down:</strong> Cannot read lower integrity levels</li>
                                                            <li>• <strong>No Write Up:</strong> Cannot write to higher integrity levels</li>
                                                            <li>• Prevents corruption of high-integrity data</li>
                                                        </ul>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Vocabulary Section -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-book text-accent mr-3"></i>
                                            4. VOCABULARY SUMMARY
                                        </h2>

                                        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
                                            <div class="grid md:grid-cols-2 gap-6">
                                                <div>
                                                    <h3 class="font-bold text-gray-900 dark:text-white mb-3">Core Principles</h3>
                                                    <div class="space-y-2 text-sm">
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">CIA Triad</span> <span class="text-gray-700 dark:text-gray-200">- Confidentiality, Integrity, Availability</span></div>
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">AAA</span> <span class="text-gray-700 dark:text-gray-200">- Authentication, Authorization, Accounting</span></div>
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">Non-repudiation</span> <span class="text-gray-700 dark:text-gray-200">- Preventing denial of actions performed</span></div>
                                                        <div><span class="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded text-blue-800 dark:text-blue-200 font-medium">Least Privilege</span> <span class="text-gray-700 dark:text-gray-200">- Minimum necessary access rights</span></div>
                                                    </div>
                                                </div>
                                                <div>
                                                    <h3 class="font-bold text-gray-900 dark:text-white mb-3">Security Models</h3>
                                                    <div class="space-y-2 text-sm">
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">RBAC</span> <span class="text-gray-700 dark:text-gray-200">- Role-Based Access Control</span></div>
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">ABAC</span> <span class="text-gray-700 dark:text-gray-200">- Attribute-Based Access Control</span></div>
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">DAC</span> <span class="text-gray-700 dark:text-gray-200">- Discretionary Access Control</span></div>
                                                        <div><span class="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200 font-medium">MAC</span> <span class="text-gray-700 dark:text-gray-200">- Mandatory Access Control</span></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Practice Questions -->
                                    <div class="mb-8">
                                        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                            <i class="fas fa-question-circle text-primary mr-3"></i>
                                            5. PRACTICE QUESTIONS
                                        </h2>

                                        <div class="space-y-4">
                                            <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border-l-4 border-blue-500">
                                                <h4 class="font-bold text-blue-800 dark:text-blue-200 mb-2">Question 1:</h4>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">Which principle of the CIA triad is primarily concerned with preventing unauthorized changes to data?</p>
                                                <div class="space-y-1 text-sm text-gray-700 dark:text-gray-200">
                                                    <p>A) Confidentiality</p>
                                                    <p>B) Integrity</p>
                                                    <p>C) Availability</p>
                                                    <p>D) Authentication</p>
                                                </div>
                                                <div class="mt-3 p-3 bg-green-100 dark:bg-green-900/30 rounded text-sm">
                                                    <strong class="text-green-800 dark:text-green-200">Answer: B)</strong> <span class="text-gray-700 dark:text-gray-200">Integrity ensures data accuracy and prevents unauthorized modifications or corruption.</span>
                                                </div>
                                            </div>

                                            <div class="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-6 border-l-4 border-purple-500">
                                                <h4 class="font-bold text-purple-800 dark:text-purple-200 mb-2">Question 2:</h4>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">What does the "No Read Up" rule in the Bell-LaPadula model prevent?</p>
                                                <div class="space-y-1 text-sm text-gray-700 dark:text-gray-200">
                                                    <p>A) Users reading data at lower classification levels</p>
                                                    <p>B) Users reading data at higher classification levels</p>
                                                    <p>C) Users writing data to higher classification levels</p>
                                                    <p>D) Users writing data to lower classification levels</p>
                                                </div>
                                                <div class="mt-3 p-3 bg-green-100 dark:bg-green-900/30 rounded text-sm">
                                                    <strong class="text-green-800 dark:text-green-200">Answer: B)</strong> <span class="text-gray-700 dark:text-gray-200">"No Read Up" prevents users from reading data at higher classification levels than their clearance.</span>
                                                </div>
                                            </div>

                                            <div class="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-6 border-l-4 border-orange-500">
                                                <h4 class="font-bold text-orange-800 dark:text-orange-200 mb-2">Question 3:</h4>
                                                <p class="text-gray-800 dark:text-gray-100 mb-3">In multi-factor authentication, what are the three factors that can be used?</p>
                                                <div class="space-y-1 text-sm text-gray-700 dark:text-gray-200">
                                                    <p>A) Username, password, and PIN</p>
                                                    <p>B) Something you know, something you have, something you are</p>
                                                    <p>C) Encryption, hashing, and digital signatures</p>
                                                    <p>D) Read, write, and execute permissions</p>
                                                </div>
                                                <div class="mt-3 p-3 bg-green-100 dark:bg-green-900/30 rounded text-sm">
                                                    <strong class="text-green-800 dark:text-green-200">Answer: B)</strong> <span class="text-gray-700 dark:text-gray-200">MFA uses something you know (password), something you have (token), and something you are (biometrics).</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Action Buttons -->
                                    <div class="text-center mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                                        <div class="flex flex-col sm:flex-row gap-4 justify-center">
                                            <button class="btn-primary px-8 py-4 text-lg font-semibold" onclick="window.cyberSecHub.markModuleComplete('google', '1', '4')">
                                                <i class="fas fa-check mr-3"></i>Mark Complete
                                            </button>
                                            <button class="btn-secondary px-8 py-4 text-lg font-semibold" onclick="window.cyberSecHub.showPage('notes')">
                                                <i class="fas fa-sticky-note mr-3"></i>Take Notes
                                            </button>
                                        </div>
                                    </div>
                                </div>
        */

        // Get content from database or return default content
        const courseContent = contentDatabase[course];
        if (courseContent && courseContent[chapter] && courseContent[chapter][moduleId]) {
            return courseContent[chapter][moduleId].content;
        }

        // Check ModuleData as fallback

        if (window.ModuleData && window.ModuleData[course] && window.ModuleData[course][chapter] && window.ModuleData[course][chapter][moduleId]) {
            const moduleData = window.ModuleData[course][chapter][moduleId];

            // Check if content is already HTML (starts with <div) or is markdown
            if (moduleData.content.trim().startsWith('<div')) {
                // Content is already HTML, return it directly
                return moduleData.content;
            } else {
                // Content is markdown, convert it
                return `
                    <div class="max-w-4xl mx-auto">
                        <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8">
                            <div class="prose prose-lg max-w-none dark:prose-invert">
                                ${this.convertMarkdownToHTML(moduleData.content)}
                            </div>
                            <div class="flex flex-col sm:flex-row gap-4 justify-center mt-8 pt-6 border-t border-gray-200 dark:border-gray-600">
                                <button class="btn-primary px-8 py-4 text-lg font-semibold" onclick="window.cyberSecHub.markModuleComplete('${course}', '${chapter}', '${moduleId}')">
                                    <i class="fas fa-check mr-3"></i>Mark Complete
                                </button>
                                <button class="btn-secondary px-8 py-4 text-lg font-semibold" onclick="window.cyberSecHub.showPage('notes')">
                                    <i class="fas fa-sticky-note mr-3"></i>Take Notes
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }
        }

        // Default content for modules without specific content
        return `
            <div class="max-w-4xl mx-auto">
                <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8">
                    <div class="text-center py-12">
                        <div class="w-24 h-24 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <i class="fas fa-graduation-cap text-3xl text-white"></i>
                        </div>
                        <h3 class="text-2xl font-semibold text-gray-900 dark:text-white mb-3">${title}</h3>
                        <p class="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                            This module covers important cybersecurity concepts. Content will be added soon to provide
                            comprehensive learning materials for this topic.
                        </p>
                        <div class="flex flex-col sm:flex-row gap-4 justify-center">
                            <button class="btn-primary px-6 py-3" onclick="window.cyberSecHub.markModuleComplete('${course}', '${chapter}', '${moduleId}')">
                                <i class="fas fa-check mr-2"></i>
                                Mark Complete
                            </button>
                            <button class="btn-secondary px-6 py-3" onclick="window.cyberSecHub.showPage('notes')">
                                <i class="fas fa-sticky-note mr-2"></i>
                                Take Notes
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Convert markdown to HTML (improved implementation)
    convertMarkdownToHTML(markdown) {
        if (!markdown) return '';


        let html = markdown;

        // Handle code blocks first (before other replacements)
        html = html.replace(/```([^`]*?)```/gms, '<pre class="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg overflow-x-auto my-4"><code class="text-sm text-gray-800 dark:text-gray-200 whitespace-pre">$1</code></pre>');

        // Handle inline code
        html = html.replace(/`([^`]+)`/g, '<code class="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-sm text-gray-800 dark:text-gray-200">$1</code>');

        // Headers
        html = html.replace(/^#### (.*$)/gim, '<h4 class="text-lg font-semibold text-gray-900 dark:text-white mt-6 mb-3">$1</h4>');
        html = html.replace(/^### (.*$)/gim, '<h3 class="text-xl font-semibold text-gray-900 dark:text-white mt-6 mb-4">$1</h3>');
        html = html.replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-6">$1</h2>');
        html = html.replace(/^# (.*$)/gim, '<h1 class="text-3xl font-bold text-gray-900 dark:text-white mt-8 mb-6">$1</h1>');

        // Bold and italic
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-gray-900 dark:text-white">$1</strong>');
        html = html.replace(/\*(.*?)\*/g, '<em class="italic text-gray-700 dark:text-gray-300">$1</em>');

        // Lists
        html = html.replace(/^- (.*$)/gim, '<li class="ml-4 text-gray-700 dark:text-gray-300 mb-1">$1</li>');

        // Tables (basic support)
        html = html.replace(/\|(.+)\|/g, function(match, content) {
            const cells = content.split('|').map(cell => cell.trim());
            return '<tr>' + cells.map(cell => `<td class="border px-4 py-2 text-gray-700 dark:text-gray-300">${cell}</td>`).join('') + '</tr>';
        });

        // Line breaks and paragraphs
        html = html.replace(/\n\n+/g, '</p><p class="text-gray-700 dark:text-gray-300 mb-4">');
        html = html.replace(/\n/g, '<br>');

        // Wrap in paragraphs
        html = '<p class="text-gray-700 dark:text-gray-300 mb-4">' + html + '</p>';

        // Clean up empty paragraphs
        html = html.replace(/<p[^>]*>\s*<\/p>/g, '');

        return html;
    }

    // Easy method to add new module content
    addModuleContent(course, chapter, moduleId, content) {
        console.log(`Adding content for ${course} Chapter ${chapter} Module ${moduleId}`);

        // This method can be called to dynamically add content
        // For now, content is stored in the getModuleContent method
        // In a real app, this would save to a database or CMS

        return content;
    }

    initContentManagement() {
        const markCompleteBtn = document.getElementById('markComplete');

        if (markCompleteBtn) {
            markCompleteBtn.addEventListener('click', () => {
                if (this.currentModule) {
                    this.markModuleComplete(this.currentModule.course, this.currentModule.chapter, this.currentModule.moduleId);
                }
            });
        }
    }

    handleFileUpload(files) {
        Array.from(files).forEach(file => {
            if (file.type === 'text/markdown' || file.name.endsWith('.md') || file.type === 'text/plain') {
                const reader = new FileReader();
                reader.onload = (e) => {
                    document.getElementById('contentTextArea').value = e.target.result;
                };
                reader.readAsText(file);
            }
        });
    }

    saveModuleContent(content) {
        if (this.currentModule && content.trim()) {
            const moduleData = this.getModuleData(this.currentModule.course, this.currentModule.chapter, this.currentModule.moduleId) || {};
            moduleData.content = content;
            moduleData.lastUpdated = new Date().toISOString();

            this.saveModuleData(this.currentModule.course, this.currentModule.chapter, this.currentModule.moduleId, moduleData);
            this.loadModuleContent(this.currentModule.course, this.currentModule.chapter, this.currentModule.moduleId);
            this.updateDashboard();

            // Hide content actions
            document.querySelector('.content-actions').style.display = 'none';
            document.getElementById('contentTextArea').value = '';
        }
    }

    markModuleComplete(course, chapter, moduleId) {
        this.updateModuleStatus(course, chapter, moduleId, 'completed');
        this.updateDashboard();
        this.updateChapterProgress(course, chapter);
    }

    updateModuleStatus(course, chapter, moduleId, status) {
        if (!this.studyData.modules[course]) {
            this.studyData.modules[course] = {};
        }

        if (!this.studyData.modules[course][chapter]) {
            this.studyData.modules[course][chapter] = {};
        }

        if (!this.studyData.modules[course][chapter][moduleId]) {
            this.studyData.modules[course][chapter][moduleId] = {};
        }

        this.studyData.modules[course][chapter][moduleId].status = status;
        this.studyData.modules[course][chapter][moduleId].lastAccessed = new Date().toISOString();

        if (status === 'completed') {
            this.studyData.modules[course][chapter][moduleId].completedDate = new Date().toISOString();
            this.updateStudyStreak();
        }

        this.saveStudyData();
        this.updateModuleVisualStatus(course, chapter, moduleId, status);
        this.updateChapterProgress(course, chapter);
    }

    updateModuleVisualStatus(course, chapter, moduleId, status) {
        const moduleLink = document.querySelector(`[data-course="${course}"][data-chapter="${chapter}"][data-module="${moduleId}"]`);
        if (moduleLink) {
            const statusDot = moduleLink.querySelector('.module-status');
            statusDot.className = 'module-status w-2 h-2 rounded-full';

            if (status === 'completed') {
                statusDot.classList.add('bg-accent');
            } else if (status === 'in-progress' || status === 'viewed') {
                statusDot.classList.add('bg-warning');
            } else {
                statusDot.classList.add('bg-gray-300', 'dark:bg-gray-600');
            }
        }
    }

    updateChapterProgress(course, chapter) {
        const chapterHeader = document.querySelector(`[data-course="${course}"] .chapter-item:nth-child(${chapter}) .chapter-header`);
        const progressSpan = chapterHeader?.querySelector('.chapter-progress');

        if (progressSpan) {
            const totalModules = 4; // Each chapter has 4 modules
            let completedModules = 0;

            // Count completed modules in this chapter
            for (let i = 1; i <= totalModules; i++) {
                const moduleData = this.getModuleData(course, chapter, i.toString());
                if (moduleData && moduleData.status === 'completed') {
                    completedModules++;
                }
            }

            progressSpan.textContent = `${completedModules}/${totalModules}`;

            // Update visual status
            progressSpan.classList.remove('bg-accent', 'bg-warning', 'text-white');
            progressSpan.classList.add('bg-gray-200', 'dark:bg-gray-600', 'text-gray-600', 'dark:text-gray-400');

            if (completedModules === totalModules) {
                progressSpan.classList.remove('bg-gray-200', 'dark:bg-gray-600', 'text-gray-600', 'dark:text-gray-400');
                progressSpan.classList.add('bg-accent', 'text-white');
            } else if (completedModules > 0) {
                progressSpan.classList.remove('bg-gray-200', 'dark:bg-gray-600', 'text-gray-600', 'dark:text-gray-400');
                progressSpan.classList.add('bg-warning', 'text-white');
            }
        }
    }

    initTheme() {
        const savedTheme = localStorage.getItem('cyberSecTheme') || 'light';
        if (savedTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        this.updateThemeIcon(savedTheme);
    }

    toggleTheme() {
        const isDark = document.documentElement.classList.contains('dark');
        const newTheme = isDark ? 'light' : 'dark';

        if (newTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }

        localStorage.setItem('cyberSecTheme', newTheme);
        this.updateThemeIcon(newTheme);
    }

    updateThemeIcon(theme) {
        const icon = document.querySelector('#themeToggle i');
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    handleSearch(query) {
        const modules = document.querySelectorAll('.module-link');
        const chapters = document.querySelectorAll('.chapter-item');

        if (!query.trim()) {
            // Show all modules and collapse chapters if no search
            modules.forEach(module => {
                module.style.display = 'flex';
            });
            chapters.forEach(chapter => {
                const moduleList = chapter.querySelector('.module-list');
                const toggle = chapter.querySelector('.chapter-toggle');
                if (moduleList) {
                    moduleList.classList.add('hidden');
                }
                if (toggle) {
                    toggle.classList.remove('expanded');
                }
            });
            return;
        }

        // Search through modules and chapters
        chapters.forEach(chapter => {
            const chapterTitle = chapter.querySelector('.chapter-title').textContent.toLowerCase();
            const chapterModules = chapter.querySelectorAll('.module-link');
            let hasMatchingModule = false;
            let chapterMatches = chapterTitle.includes(query.toLowerCase());

            // Check each module in the chapter
            chapterModules.forEach(module => {
                const moduleTitle = module.textContent.toLowerCase();
                const moduleMatches = moduleTitle.includes(query.toLowerCase());

                module.style.display = (moduleMatches || chapterMatches) ? 'flex' : 'none';

                if (moduleMatches) {
                    hasMatchingModule = true;
                }
            });

            // Show/hide chapter based on matches
            if (chapterMatches || hasMatchingModule) {
                const moduleList = chapter.querySelector('.module-list');
                const toggle = chapter.querySelector('.chapter-toggle');
                if (moduleList) {
                    moduleList.classList.remove('hidden');
                }
                if (toggle) {
                    toggle.classList.add('expanded');
                }
            } else {
                const moduleList = chapter.querySelector('.module-list');
                const toggle = chapter.querySelector('.chapter-toggle');
                if (moduleList) {
                    moduleList.classList.add('hidden');
                }
                if (toggle) {
                    toggle.classList.remove('expanded');
                }
            }
        });
    }





    loadStudyData() {
        const data = localStorage.getItem('cyberSecStudyData');
        return data ? JSON.parse(data) : {
            modules: {},
            flashcards: {},
            notes: {},
            progress: {
                streak: 0,
                lastStudied: null,
                studyTime: {},
                goals: { daily: 30 }
            }
        };
    }

    saveStudyData() {
        localStorage.setItem('cyberSecStudyData', JSON.stringify(this.studyData));
    }

    getModuleData(course, chapter, moduleId) {
        return this.studyData.modules[course] &&
               this.studyData.modules[course][chapter] &&
               this.studyData.modules[course][chapter][moduleId];
    }

    saveModuleData(course, chapter, moduleId, data) {
        if (!this.studyData.modules[course]) {
            this.studyData.modules[course] = {};
        }
        if (!this.studyData.modules[course][chapter]) {
            this.studyData.modules[course][chapter] = {};
        }
        this.studyData.modules[course][chapter][moduleId] = data;
        this.saveStudyData();
    }

    updateDashboard() {
        const totalModules = document.querySelectorAll('.module-link').length;
        let completedCount = 0;
        console.log('Total modules found:', totalModules);

        // Count completed modules across all courses and chapters
        Object.values(this.studyData.modules).forEach(course => {
            Object.values(course).forEach(chapter => {
                Object.values(chapter).forEach(module => {
                    if (module.status === 'completed') {
                        completedCount++;
                    }
                });
            });
        });

        const progressPercent = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;

        document.getElementById('totalModules').textContent = totalModules;
        document.getElementById('completedModules').textContent = completedCount;
        document.getElementById('progressPercent').textContent = `${progressPercent}%`;
        document.getElementById('progressFill').style.width = `${progressPercent}%`;

        // Update streak
        document.getElementById('currentStreak').textContent = this.studyData.progress.streak;
        document.getElementById('lastStudied').textContent = this.studyData.progress.lastStudied
            ? new Date(this.studyData.progress.lastStudied).toLocaleDateString()
            : 'Never';

        // Update study time
        const today = new Date().toDateString();
        const todayTime = this.studyData.progress.studyTime[today] || 0;
        document.getElementById('todayStudyTime').textContent = todayTime;

        const goalPercent = Math.min((todayTime / this.studyData.progress.goals.daily) * 100, 100);
        document.getElementById('goalFill').style.width = `${goalPercent}%`;

        // Set goal input
        document.getElementById('studyGoal').value = this.studyData.progress.goals.daily;
    }

    updateStudyStreak() {
        const today = new Date().toDateString();
        const lastStudied = this.studyData.progress.lastStudied;

        if (!lastStudied || lastStudied !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);

            if (lastStudied === yesterday.toDateString()) {
                this.studyData.progress.streak += 1;
            } else if (!lastStudied) {
                this.studyData.progress.streak = 1;
            } else {
                this.studyData.progress.streak = 1;
            }

            this.studyData.progress.lastStudied = today;
        }
    }

    updateStudyGoal(minutes) {
        this.studyData.progress.goals.daily = parseInt(minutes);
        this.saveStudyData();
        this.updateDashboard();
    }

    // Placeholder methods for future implementation
    loadFlashcardsPage() {
        this.flashcards.loadFlashcardsPage();
    }

    loadQuizPage() {
        this.quiz.loadQuizPage();
    }

    loadNotesPage() {
        const page = document.getElementById('notes');
        const savedNotes = this.studyData.notes.general || '';

        page.innerHTML = `
            <header class="page-header">
                <h1>Study Notes</h1>
                <div class="header-actions">
                    <button class="btn secondary" id="exportNotes">
                        <i class="fas fa-download"></i> Export
                    </button>
                    <button class="btn primary" id="saveNotes">
                        <i class="fas fa-save"></i> Save Notes
                    </button>
                </div>
            </header>
            <div class="notes-container">
                <textarea id="notesEditor" placeholder="Write your study notes here...">${savedNotes}</textarea>
            </div>
        `;

        document.getElementById('saveNotes').addEventListener('click', () => {
            this.studyData.notes.general = document.getElementById('notesEditor').value;
            this.saveStudyData();
        });
    }

    loadReferencePage() {
        const page = document.getElementById('reference');
        page.innerHTML = `
            <header class="page-header">
                <h1>Quick Reference</h1>
                <div class="header-actions">
                    <button class="btn primary" id="addReference">
                        <i class="fas fa-plus"></i> Add Item
                    </button>
                </div>
            </header>
            <div class="reference-grid">
                <div class="reference-card">
                    <h3>Common Ports</h3>
                    <ul>
                        <li><strong>21:</strong> FTP</li>
                        <li><strong>22:</strong> SSH</li>
                        <li><strong>23:</strong> Telnet</li>
                        <li><strong>25:</strong> SMTP</li>
                        <li><strong>53:</strong> DNS</li>
                        <li><strong>80:</strong> HTTP</li>
                        <li><strong>110:</strong> POP3</li>
                        <li><strong>143:</strong> IMAP</li>
                        <li><strong>443:</strong> HTTPS</li>
                        <li><strong>993:</strong> IMAPS</li>
                        <li><strong>995:</strong> POP3S</li>
                    </ul>
                </div>
                <div class="reference-card">
                    <h3>Security Acronyms</h3>
                    <ul>
                        <li><strong>CIA:</strong> Confidentiality, Integrity, Availability</li>
                        <li><strong>AAA:</strong> Authentication, Authorization, Accounting</li>
                        <li><strong>IDS:</strong> Intrusion Detection System</li>
                        <li><strong>IPS:</strong> Intrusion Prevention System</li>
                        <li><strong>SIEM:</strong> Security Information Event Management</li>
                        <li><strong>SOC:</strong> Security Operations Center</li>
                        <li><strong>SOAR:</strong> Security Orchestration Automation Response</li>
                        <li><strong>XDR:</strong> Extended Detection and Response</li>
                        <li><strong>CSIRT:</strong> Computer Security Incident Response Team</li>
                    </ul>
                </div>
            </div>
        `;
    }

    loadStudyToolsPage() {
        const page = document.getElementById('study-tools');
        const todayStats = this.getTodayStudyStats();

        page.innerHTML = `
            <header class="page-header">
                <h1>Study Tools</h1>
                <div class="header-actions">
                    <button class="btn secondary" id="studyHistory">
                        <i class="fas fa-history"></i> Study History
                    </button>
                </div>
            </header>

            <div class="study-tools-grid">
                <!-- Pomodoro Timer -->
                <div class="tool-card pomodoro-card">
                    <div class="tool-header">
                        <h3><i class="fas fa-clock"></i> Pomodoro Timer</h3>
                        <div class="timer-phase" id="timerPhase">Focus Time</div>
                    </div>

                    <div class="timer-display">
                        <div class="timer-circle">
                            <svg class="progress-ring" width="200" height="200">
                                <circle class="progress-ring-circle" cx="100" cy="100" r="90"></circle>
                            </svg>
                            <div class="timer-text">
                                <span id="timerDisplay">25:00</span>
                                <span class="timer-label">minutes</span>
                            </div>
                        </div>
                    </div>

                    <div class="timer-settings">
                        <div class="setting-group">
                            <label>Focus Time:</label>
                            <select id="focusTime">
                                <option value="15">15 min</option>
                                <option value="25" selected>25 min</option>
                                <option value="30">30 min</option>
                                <option value="45">45 min</option>
                                <option value="60">60 min</option>
                            </select>
                        </div>
                        <div class="setting-group">
                            <label>Break Time:</label>
                            <select id="breakTime">
                                <option value="5" selected>5 min</option>
                                <option value="10">10 min</option>
                                <option value="15">15 min</option>
                                <option value="20">20 min</option>
                            </select>
                        </div>
                    </div>

                    <div class="timer-controls">
                        <button class="btn primary" id="startTimer">
                            <i class="fas fa-play"></i> Start
                        </button>
                        <button class="btn secondary" id="pauseTimer" disabled>
                            <i class="fas fa-pause"></i> Pause
                        </button>
                        <button class="btn secondary" id="resetTimer">
                            <i class="fas fa-stop"></i> Reset
                        </button>
                    </div>

                    <div class="pomodoro-counter">
                        <span>Pomodoros Today: </span>
                        <span id="todayPomodoros">${todayStats.pomodoros}</span>
                    </div>
                </div>

                <!-- Session Stats -->
                <div class="tool-card stats-card">
                    <h3><i class="fas fa-chart-bar"></i> Today's Progress</h3>
                    <div class="session-stats">
                        <div class="stat-item">
                            <div class="stat-icon"><i class="fas fa-clock"></i></div>
                            <div class="stat-content">
                                <span class="stat-number" id="sessionTime">${todayStats.totalMinutes}</span>
                                <span class="stat-label">Minutes Studied</span>
                            </div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-icon"><i class="fas fa-play-circle"></i></div>
                            <div class="stat-content">
                                <span class="stat-number" id="sessionsCount">${todayStats.sessions}</span>
                                <span class="stat-label">Study Sessions</span>
                            </div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-icon"><i class="fas fa-target"></i></div>
                            <div class="stat-content">
                                <span class="stat-number" id="goalProgress">${this.studyData.progress.goals.daily}</span>
                                <span class="stat-label">Daily Goal</span>
                            </div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-icon"><i class="fas fa-fire"></i></div>
                            <div class="stat-content">
                                <span class="stat-number" id="currentStreak">${this.studyData.progress.streak}</span>
                                <span class="stat-label">Day Streak</span>
                            </div>
                        </div>
                    </div>

                    <div class="daily-goal-progress">
                        <div class="goal-header">
                            <span>Daily Goal Progress</span>
                            <span>${Math.min(100, Math.round((todayStats.totalMinutes / this.studyData.progress.goals.daily) * 100))}%</span>
                        </div>
                        <div class="goal-bar">
                            <div class="goal-fill" style="width: ${Math.min(100, (todayStats.totalMinutes / this.studyData.progress.goals.daily) * 100)}%"></div>
                        </div>
                    </div>
                </div>

                <!-- Focus Mode -->
                <div class="tool-card focus-card">
                    <h3><i class="fas fa-eye-slash"></i> Focus Mode</h3>
                    <p>Minimize distractions while studying</p>
                    <div class="focus-options">
                        <label class="focus-option">
                            <input type="checkbox" id="blockSocial">
                            <span>Block social media reminders</span>
                        </label>
                        <label class="focus-option">
                            <input type="checkbox" id="fullscreen">
                            <span>Enter fullscreen mode</span>
                        </label>
                        <label class="focus-option">
                            <input type="checkbox" id="whiteNoise">
                            <span>Play white noise</span>
                        </label>
                    </div>
                    <button class="btn primary" id="toggleFocus">
                        <i class="fas fa-power-off"></i> Enable Focus Mode
                    </button>
                </div>

                <!-- Quick Actions -->
                <div class="tool-card actions-card">
                    <h3><i class="fas fa-bolt"></i> Quick Actions</h3>
                    <div class="quick-actions">
                        <button class="btn secondary action-btn" onclick="window.cyberSecHub.flashcards.loadFlashcardsPage(); window.cyberSecHub.showPage('flashcards')">
                            <i class="fas fa-cards-blank"></i>
                            <span>Study Flashcards</span>
                        </button>
                        <button class="btn secondary action-btn" onclick="window.cyberSecHub.quiz.showQuickQuizModal()">
                            <i class="fas fa-question-circle"></i>
                            <span>Quick Quiz</span>
                        </button>
                        <button class="btn secondary action-btn" onclick="window.cyberSecHub.showPage('notes')">
                            <i class="fas fa-sticky-note"></i>
                            <span>Take Notes</span>
                        </button>
                        <button class="btn secondary action-btn" onclick="window.cyberSecHub.showPage('reference')">
                            <i class="fas fa-book-open"></i>
                            <span>Quick Reference</span>
                        </button>
                    </div>
                </div>
            </div>
        `;

        this.initStudyToolsEvents();
    }

    getTodayStudyStats() {
        const today = new Date().toDateString();
        const studyTime = this.studyData.progress.studyTime || {};
        const sessions = this.studyData.studySessions || [];

        const todaySessions = sessions.filter(session =>
            new Date(session.date).toDateString() === today
        );

        return {
            totalMinutes: studyTime[today] || 0,
            sessions: todaySessions.length,
            pomodoros: todaySessions.filter(s => s.type === 'pomodoro').length
        };
    }

    initStudyToolsEvents() {
        this.pomodoroTimer = {
            timeLeft: 25 * 60,
            totalTime: 25 * 60,
            isRunning: false,
            isPaused: false,
            isBreak: false,
            interval: null,
            completedPomodoros: 0
        };

        // Timer controls
        document.getElementById('startTimer').addEventListener('click', () => {
            this.startPomodoro();
        });

        document.getElementById('pauseTimer').addEventListener('click', () => {
            this.pausePomodoro();
        });

        document.getElementById('resetTimer').addEventListener('click', () => {
            this.resetPomodoro();
        });

        // Timer settings
        document.getElementById('focusTime').addEventListener('change', (e) => {
            if (!this.pomodoroTimer.isRunning) {
                this.setFocusTime(parseInt(e.target.value));
            }
        });

        // Focus mode
        document.getElementById('toggleFocus').addEventListener('click', () => {
            this.toggleFocusMode();
        });

        // Update timer display initially
        this.updateTimerDisplay();
    }

    startPomodoro() {
        const timer = this.pomodoroTimer;

        if (timer.isPaused) {
            timer.isPaused = false;
        } else if (!timer.isRunning) {
            timer.isRunning = true;
            this.recordStudySessionStart();
        }

        timer.interval = setInterval(() => {
            timer.timeLeft--;
            this.updateTimerDisplay();

            if (timer.timeLeft <= 0) {
                this.completePomodoro();
            }
        }, 1000);

        // Update button states
        document.getElementById('startTimer').disabled = true;
        document.getElementById('pauseTimer').disabled = false;
        document.getElementById('focusTime').disabled = true;
        document.getElementById('breakTime').disabled = true;
    }

    pausePomodoro() {
        const timer = this.pomodoroTimer;

        if (timer.interval) {
            clearInterval(timer.interval);
            timer.interval = null;
        }

        timer.isPaused = true;

        // Update button states
        document.getElementById('startTimer').disabled = false;
        document.getElementById('pauseTimer').disabled = true;
    }

    resetPomodoro() {
        const timer = this.pomodoroTimer;

        if (timer.interval) {
            clearInterval(timer.interval);
            timer.interval = null;
        }

        // Reset to focus time
        const focusMinutes = parseInt(document.getElementById('focusTime').value);
        timer.timeLeft = focusMinutes * 60;
        timer.totalTime = focusMinutes * 60;
        timer.isRunning = false;
        timer.isPaused = false;
        timer.isBreak = false;

        document.getElementById('timerPhase').textContent = 'Focus Time';

        // Update button states
        document.getElementById('startTimer').disabled = false;
        document.getElementById('pauseTimer').disabled = true;
        document.getElementById('focusTime').disabled = false;
        document.getElementById('breakTime').disabled = false;

        this.updateTimerDisplay();
    }

    completePomodoro() {
        const timer = this.pomodoroTimer;

        if (timer.interval) {
            clearInterval(timer.interval);
            timer.interval = null;
        }

        if (!timer.isBreak) {
            // Completed a focus session
            timer.completedPomodoros++;
            this.recordPomodoroComplete();

            // Start break
            const breakMinutes = parseInt(document.getElementById('breakTime').value);
            timer.timeLeft = breakMinutes * 60;
            timer.totalTime = breakMinutes * 60;
            timer.isBreak = true;
            document.getElementById('timerPhase').textContent = 'Break Time';

            // Show notification
            this.showPomodoroNotification('Focus session complete! Time for a break.');

        } else {
            // Completed a break
            const focusMinutes = parseInt(document.getElementById('focusTime').value);
            timer.timeLeft = focusMinutes * 60;
            timer.totalTime = focusMinutes * 60;
            timer.isBreak = false;
            document.getElementById('timerPhase').textContent = 'Focus Time';

            this.showPomodoroNotification('Break complete! Ready for another focus session?');
        }

        timer.isRunning = false;
        timer.isPaused = false;

        // Update button states
        document.getElementById('startTimer').disabled = false;
        document.getElementById('pauseTimer').disabled = true;
        document.getElementById('focusTime').disabled = false;
        document.getElementById('breakTime').disabled = false;

        this.updateTimerDisplay();
        this.updateStudyStats();
    }

    updateTimerDisplay() {
        const timer = this.pomodoroTimer;
        const minutes = Math.floor(timer.timeLeft / 60);
        const seconds = timer.timeLeft % 60;

        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        document.getElementById('timerDisplay').textContent = timeString;

        // Update progress ring
        const progressRing = document.querySelector('.progress-ring-circle');
        if (progressRing) {
            const radius = 90;
            const circumference = 2 * Math.PI * radius;
            const progress = (timer.totalTime - timer.timeLeft) / timer.totalTime;
            const offset = circumference - (progress * circumference);

            progressRing.style.strokeDasharray = circumference;
            progressRing.style.strokeDashoffset = offset;
        }

        // Update document title for browser tab
        if (timer.isRunning && !timer.isPaused) {
            document.title = `${timeString} - ${timer.isBreak ? 'Break' : 'Focus'} - CyberSec Hub`;
        } else {
            document.title = 'Cybersecurity Study Hub';
        }
    }

    setFocusTime(minutes) {
        const timer = this.pomodoroTimer;
        timer.timeLeft = minutes * 60;
        timer.totalTime = minutes * 60;
        this.updateTimerDisplay();
    }

    recordStudySessionStart() {
        if (!this.studyData.studySessions) {
            this.studyData.studySessions = [];
        }

        this.currentSession = {
            id: Date.now().toString(),
            type: 'pomodoro',
            startTime: new Date().toISOString(),
            date: new Date().toDateString()
        };
    }

    recordPomodoroComplete() {
        if (this.currentSession) {
            this.currentSession.endTime = new Date().toISOString();
            this.currentSession.completed = true;

            const duration = Math.floor((new Date(this.currentSession.endTime) - new Date(this.currentSession.startTime)) / 1000 / 60);
            this.currentSession.duration = duration;

            this.studyData.studySessions.push(this.currentSession);

            // Update daily study time
            const today = new Date().toDateString();
            if (!this.studyData.progress.studyTime) {
                this.studyData.progress.studyTime = {};
            }
            this.studyData.progress.studyTime[today] = (this.studyData.progress.studyTime[today] || 0) + duration;

            // Update streak
            this.updateStudyStreak();

            this.saveStudyData();
            this.currentSession = null;
        }

        // Update pomodoro count display
        const todayStats = this.getTodayStudyStats();
        document.getElementById('todayPomodoros').textContent = todayStats.pomodoros + 1;
    }

    showPomodoroNotification(message) {
        // Simple notification system
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Pomodoro Timer', { body: message });
        } else {
            // Fallback to in-app notification
            const notification = document.createElement('div');
            notification.className = 'pomodoro-notification';
            notification.innerHTML = `
                <div class="notification-content">
                    <i class="fas fa-bell"></i>
                    <span>${message}</span>
                </div>
            `;

            document.body.appendChild(notification);

            setTimeout(() => {
                notification.classList.add('show');
            }, 100);

            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 300);
            }, 3000);
        }
    }

    updateStudyStats() {
        const todayStats = this.getTodayStudyStats();

        document.getElementById('sessionTime').textContent = todayStats.totalMinutes;
        document.getElementById('sessionsCount').textContent = todayStats.sessions;
        document.getElementById('todayPomodoros').textContent = todayStats.pomodoros;

        // Update goal progress
        const goalProgress = Math.min(100, Math.round((todayStats.totalMinutes / this.studyData.progress.goals.daily) * 100));
        document.getElementById('goalProgress').textContent = this.studyData.progress.goals.daily;

        const goalBar = document.querySelector('.study-tools-grid .goal-fill');
        if (goalBar) {
            goalBar.style.width = `${goalProgress}%`;
        }
    }

    toggleFocusMode() {
        const button = document.getElementById('toggleFocus');
        const isActive = button.classList.contains('active');

        if (isActive) {
            // Disable focus mode
            button.classList.remove('active');
            button.innerHTML = '<i class="fas fa-power-off"></i> Enable Focus Mode';
            document.body.classList.remove('focus-mode');
        } else {
            // Enable focus mode
            button.classList.add('active');
            button.innerHTML = '<i class="fas fa-power-off"></i> Disable Focus Mode';
            document.body.classList.add('focus-mode');

            // Apply focus options
            if (document.getElementById('fullscreen').checked && document.documentElement.requestFullscreen) {
                document.documentElement.requestFullscreen();
            }
        }
    }

    loadSettingsPage() {
        const page = document.getElementById('settings');
        page.innerHTML = `
            <header class="page-header">
                <h1>Settings</h1>
            </header>
            <div class="settings-container">
                <div class="settings-section">
                    <h3>Data Management</h3>
                    <div class="settings-actions">
                        <button class="btn secondary" id="clearData">
                            <i class="fas fa-trash"></i> Clear All Data
                        </button>
                        <button class="btn secondary" id="resetProgress">
                            <i class="fas fa-undo"></i> Reset Progress
                        </button>
                    </div>
                </div>
                <div class="settings-section">
                    <h3>Export Options</h3>
                    <div class="settings-actions">
                        <button class="btn primary" id="exportAll">
                            <i class="fas fa-download"></i> Export Everything
                        </button>
                        <button class="btn secondary" id="exportModules">
                            <i class="fas fa-file-export"></i> Export Modules Only
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    showAddModuleModal(course) {
        const modal = document.getElementById('addModuleModal');
        document.getElementById('newModuleCourse').value = course;
        modal.classList.add('show');

        document.getElementById('addModuleForm').onsubmit = (e) => {
            e.preventDefault();
            const title = document.getElementById('newModuleTitle').value;
            const selectedCourse = document.getElementById('newModuleCourse').value;

            this.addModule(selectedCourse, title);
            this.closeModal();
        };
    }

    addModule(course, title) {
        const moduleList = document.getElementById(`${course}Modules`);
        const moduleCount = moduleList.children.length + 1;

        const li = document.createElement('li');
        li.innerHTML = `
            <a href="#module" class="nav-link module-link" data-course="${course}" data-module="${moduleCount}">
                <span class="module-status empty"></span>
                ${title}
            </a>
        `;

        moduleList.appendChild(li);

        // Add event listener to new module
        li.querySelector('.nav-link').addEventListener('click', (e) => {
            e.preventDefault();
            this.handleNavigation(e.target.closest('.nav-link'));
        });

        // Save module data
        this.saveModuleData(course, moduleCount.toString(), { title, status: 'empty' });
        this.updateDashboard();
    }

    closeModal() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('show');
        });
    }

    exportData() {
        const dataToExport = {
            studyData: this.studyData,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };

        const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cybersec-study-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';

        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const importedData = JSON.parse(event.target.result);
                        if (importedData.studyData) {
                            this.studyData = { ...this.studyData, ...importedData.studyData };
                            this.saveStudyData();
                            this.updateDashboard();
                            alert('Data imported successfully!');
                            location.reload(); // Refresh to show imported modules
                        }
                    } catch (error) {
                        alert('Error importing data. Please check the file format.');
                    }
                };
                reader.readAsText(file);
            }
        };

        input.click();
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.cyberSecHub = new CyberSecHub();
});