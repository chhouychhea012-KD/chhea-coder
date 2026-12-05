import type { Project } from "./portfolio";

type Story = Pick<Project, "challenge" | "solution" | "features" | "responsibilities">;
const l = (en: string, km: string) => ({ en, km });

// Summaries of the supplied project descriptions and experience, without inferred metrics.
export const projectStories: Partial<Record<string, Story>> = {
  "kd-business-platforms": {
    challenge: l("Business teams need connected tools for customer relationships, education, HR, branch operations and commercial workflows, with consistent access across applications.", "ក្រុមអាជីវកម្មត្រូវការឧបករណ៍ភ្ជាប់គ្នាសម្រាប់អតិថិជន អប់រំ ធនធានមនុស្ស ប្រតិបត្តិការសាខា និងលំហូរការងារពាណិជ្ជកម្ម ព្រមទាំងការគ្រប់គ្រងសិទ្ធិរួម។"),
    solution: l("Contribute across interfaces, REST APIs and databases, connecting enterprise applications through the KD Ecosystem Portal with Keycloak and Single Sign-On.", "រួមចំណែកលើចំណុចប្រទាក់ REST APIs និងមូលដ្ឋានទិន្នន័យ ដោយភ្ជាប់កម្មវិធីសហគ្រាសតាម KD Ecosystem Portal ជាមួយ Keycloak និង Single Sign-On។"),
    features: { en: ["CRM, education and HR platforms", "Branch and commercial management workflows", "Dashboards and role-based access", "Centralized identity with Keycloak and SSO"], km: ["វេទិកា CRM អប់រំ និងធនធានមនុស្ស", "លំហូរការងារគ្រប់គ្រងសាខា និងពាណិជ្ជកម្ម", "ផ្ទាំងរបាយការណ៍ និងសិទ្ធិតាមតួនាទី", "អត្តសញ្ញាណរួមជាមួយ Keycloak និង SSO"] },
    responsibilities: { en: ["Develop and maintain frontend and backend functionality", "Connect APIs, data models and business workflows", "Collaborate on security, testing, performance and deployment"], km: ["អភិវឌ្ឍ និងថែទាំមុខងារ Frontend និង Backend", "ភ្ជាប់ APIs គំរូទិន្នន័យ និងលំហូរការងារ", "សហការលើសុវត្ថិភាព ការធ្វើតេស្ត ប្រសិទ្ធភាព និងការដាក់ប្រើ"] },
  },
  "consultant-agreement-management": {
    challenge: l("Consultant service agreements involved manual work across creation, tracking and document processing. The team needed a structured way to manage the workflow.", "កិច្ចព្រមព្រៀងទីប្រឹក្សាត្រូវការការងារដោយដៃក្នុងការបង្កើត តាមដាន និងដំណើរការឯកសារ។ ក្រុមត្រូវការវិធីមានរចនាសម្ព័ន្ធដើម្បីគ្រប់គ្រងលំហូរការងារ។"),
    solution: l("Designed, developed and deployed a web-based Service Agreement Management System during my internship, combining responsive interfaces with backend processing and secure data handling.", "បានរចនា អភិវឌ្ឍ និងដាក់ឱ្យប្រើប្រព័ន្ធគ្រប់គ្រងកិច្ចព្រមព្រៀងតាមវេប ក្នុងពេលហាត់ការ ដោយភ្ជាប់ចំណុចប្រទាក់ឆ្លើយតប មុខងារ Backend និងការគ្រប់គ្រងទិន្នន័យមានសុវត្ថិភាព។"),
    features: { en: ["Agreement creation and management", "Workflow and agreement tracking", "Document processing", "Web deployment on AWS EC2 and Ubuntu"], km: ["បង្កើត និងគ្រប់គ្រងកិច្ចព្រមព្រៀង", "តាមដានលំហូរការងារ និងកិច្ចព្រមព្រៀង", "ដំណើរការឯកសារ", "ដាក់ប្រើលើ AWS EC2 និង Ubuntu"] },
    responsibilities: { en: ["Translate consultant agreement workflows into a web application", "Build responsive interfaces and backend functionality", "Support data integrity, security and deployment"], km: ["បម្លែងលំហូរការងារកិច្ចព្រមព្រៀងទៅជាកម្មវិធីវេប", "បង្កើតចំណុចប្រទាក់ឆ្លើយតប និងមុខងារ Backend", "គាំទ្រភាពត្រឹមត្រូវនៃទិន្នន័យ សុវត្ថិភាព និងការដាក់ប្រើ"] },
  },
  "restaurant-ordering-platform": {
    challenge: l("Restaurant operations bring together orders, payments and stock. The project needed to make those daily activities understandable within one platform.", "ប្រតិបត្តិការភោជនីយដ្ឋានរួមមានការបញ្ជាទិញ ការទូទាត់ និងស្តុក។ គម្រោងត្រូវការរៀបចំការងារប្រចាំថ្ងៃទាំងនេះឱ្យងាយយល់ក្នុងវេទិកាមួយ។"),
    solution: l("Developed an ordering and POS platform with inventory tracking, financial reporting and dashboard analytics, supported by barcode and Telegram chatbot integration.", "បានអភិវឌ្ឍវេទិកាបញ្ជាទិញ និង POS ដែលមានការតាមដានស្តុក របាយការណ៍ហិរញ្ញវត្ថុ និងផ្ទាំងវិភាគ ព្រមទាំងការភ្ជាប់បារកូដ និង Telegram chatbot។"),
    features: { en: ["Order management and POS payments", "Inventory tracking", "Financial reports and dashboard analytics", "Barcode and Telegram chatbot integration"], km: ["គ្រប់គ្រងការបញ្ជាទិញ និងទូទាត់ POS", "តាមដានស្តុក", "របាយការណ៍ហិរញ្ញវត្ថុ និងផ្ទាំងវិភាគ", "ភ្ជាប់បារកូដ និង Telegram chatbot"] },
    responsibilities: { en: ["Design and develop the restaurant platform", "Connect order, payment and inventory functionality", "Implement reporting and application integrations"], km: ["រចនា និងអភិវឌ្ឍវេទិកាភោជនីយដ្ឋាន", "ភ្ជាប់មុខងារបញ្ជាទិញ ទូទាត់ និងស្តុក", "អនុវត្តរបាយការណ៍ និងការភ្ជាប់កម្មវិធី"] },
  },
  "leave-management-system": {
    challenge: l("Staff attendance, leave and permissions need clear visibility so teams can coordinate their work and follow the same records.", "វត្តមាន ការឈប់សម្រាក និងសិទ្ធិរបស់បុគ្គលិកត្រូវមានភាពច្បាស់លាស់ ដើម្បីឱ្យក្រុមអាចសម្របសម្រួលការងារ និងប្រើកំណត់ត្រារួម។"),
    solution: l("Built a Laravel-based management system during Virtual Company Two to bring staff attendance and leave information together, then deployed it on AWS EC2 with Ubuntu.", "បានបង្កើតប្រព័ន្ធគ្រប់គ្រងដោយ Laravel ក្នុង Virtual Company Two ដើម្បីប្រមូលព័ត៌មានវត្តមាន និងការឈប់សម្រាក រួចដាក់ប្រើលើ AWS EC2 ជាមួយ Ubuntu។"),
    features: { en: ["Staff attendance tracking", "Leave and permission management", "Shared visibility for team coordination", "AWS EC2 deployment"], km: ["តាមដានវត្តមានបុគ្គលិក", "គ្រប់គ្រងការឈប់សម្រាក និងសិទ្ធិ", "ព័ត៌មានរួមសម្រាប់សម្របសម្រួលក្រុម", "ដាក់ប្រើលើ AWS EC2"] },
    responsibilities: { en: ["Develop the Laravel application", "Organize staff attendance and leave functionality", "Deploy the system on Ubuntu Linux"], km: ["អភិវឌ្ឍកម្មវិធី Laravel", "រៀបចំមុខងារវត្តមាន និងការឈប់សម្រាក", "ដាក់ប្រើប្រព័ន្ធលើ Ubuntu Linux"] },
  },
  "pos-system": {
    challenge: l("A point-of-sale workflow needs to connect sales with stock and financial tracking. The school project also required coordinated team delivery.", "លំហូរការលក់ POS ត្រូវភ្ជាប់ការលក់ជាមួយស្តុក និងការតាមដានហិរញ្ញវត្ថុ។ គម្រោងសិក្សានេះក៏ត្រូវការការសម្របសម្រួលក្រុមផងដែរ។"),
    solution: l("Worked as Scrum Master and coder on a PHP MVC and MySQL POS system, bringing together inventory, financial tracking, barcode scanning and Telegram chatbot integration.", "បានធ្វើជាតួនាទី Scrum Master និងអ្នកសរសេរកូដលើប្រព័ន្ធ POS ដោយ PHP MVC និង MySQL ដែលរួមមានស្តុក ការតាមដានហិរញ្ញវត្ថុ បារកូដ និង Telegram chatbot។"),
    features: { en: ["Point-of-sale workflows", "Inventory and financial tracking", "Barcode scanning", "Telegram chatbot integration"], km: ["លំហូរការលក់ POS", "តាមដានស្តុក និងហិរញ្ញវត្ថុ", "ស្កេនបារកូដ", "ភ្ជាប់ Telegram chatbot"] },
    responsibilities: { en: ["Support team delivery as Scrum Master", "Contribute application code using PHP MVC and MySQL", "Collaborate on the POS features and integrations"], km: ["គាំទ្រការងារក្រុមជាតួនាទី Scrum Master", "រួមចំណែកកូដដោយ PHP MVC និង MySQL", "សហការលើមុខងារ POS និងការភ្ជាប់ប្រព័ន្ធ"] },
  },
  "task-management-app": {
    challenge: l("Task planning needs a clear view of what to do, how work is organized and where each task stands.", "ការរៀបចំកិច្ចការត្រូវការទិដ្ឋភាពច្បាស់លាស់ពីអ្វីដែលត្រូវធ្វើ របៀបរៀបចំការងារ និងស្ថានភាពកិច្ចការនីមួយៗ។"),
    solution: l("Led a school project to build a task-planning application with task creation, organization, status tracking and calendar integration.", "បានដឹកនាំគម្រោងសិក្សាបង្កើតកម្មវិធីរៀបចំកិច្ចការ ដែលមានការបង្កើត រៀបចំ តាមដានស្ថានភាព និងការភ្ជាប់ប្រតិទិន។"),
    features: { en: ["Task creation and organization", "Task status tracking", "Calendar integration", "Web interface for planning work"], km: ["បង្កើត និងរៀបចំកិច្ចការ", "តាមដានស្ថានភាពកិច្ចការ", "ភ្ជាប់ប្រតិទិន", "ចំណុចប្រទាក់វេបសម្រាប់រៀបចំការងារ"] },
    responsibilities: { en: ["Guide the project as team lead", "Contribute to the task-planning interface", "Coordinate implementation of the core planning features"], km: ["ដឹកនាំគម្រោងជាប្រធានក្រុម", "រួមចំណែកលើចំណុចប្រទាក់រៀបចំកិច្ចការ", "សម្របសម្រួលការអនុវត្តមុខងារស្នូល"] },
  },
  "web-scraping-automation": {
    challenge: l("Collecting information from websites can involve repetitive work. The project focused on making collection and organization easier through a desktop interface.", "ការប្រមូលព័ត៌មានពីវេបសាយអាចត្រូវការការងារដដែលៗ។ គម្រោងផ្តោតលើការធ្វើឱ្យការប្រមូល និងរៀបចំទិន្នន័យងាយស្រួលតាមចំណុចប្រទាក់ Desktop។"),
    solution: l("Led the development of a Python tool using Requests and BeautifulSoup to collect website data, with a Tkinter interface and structured JSON data.", "បានដឹកនាំការអភិវឌ្ឍឧបករណ៍ Python ដោយប្រើ Requests និង BeautifulSoup ដើម្បីប្រមូលទិន្នន័យវេបសាយ ជាមួយចំណុចប្រទាក់ Tkinter និងទិន្នន័យ JSON។"),
    features: { en: ["Website data collection", "HTML parsing with BeautifulSoup", "Tkinter desktop interface", "Structured data for analysis"], km: ["ប្រមូលទិន្នន័យវេបសាយ", "វិភាគ HTML ដោយ BeautifulSoup", "ចំណុចប្រទាក់ Desktop Tkinter", "ទិន្នន័យមានរចនាសម្ព័ន្ធសម្រាប់វិភាគ"] },
    responsibilities: { en: ["Lead the school project", "Contribute to data collection and organization", "Connect the Python workflow with a user-friendly GUI"], km: ["ដឹកនាំគម្រោងសិក្សា", "រួមចំណែកក្នុងការប្រមូល និងរៀបចំទិន្នន័យ", "ភ្ជាប់លំហូរការងារ Python ជាមួយ GUI ងាយប្រើ"] },
  },
  "music-band-website": {
    challenge: l("A band needs a clear place for audiences to discover its identity, music and videos across different devices.", "ក្រុមតន្ត្រីត្រូវការកន្លែងច្បាស់លាស់សម្រាប់ទស្សនិកជនស្វែងយល់ពីក្រុម តន្ត្រី និងវីដេអូនៅលើឧបករណ៍ផ្សេងៗ។"),
    solution: l("Led a responsive website project using HTML, CSS and SASS, organizing band information and media into an accessible browsing experience.", "បានដឹកនាំគម្រោងវេបសាយឆ្លើយតបដោយ HTML, CSS និង SASS ដោយរៀបចំព័ត៌មានក្រុម និងមេឌាឱ្យងាយស្រួលមើល។"),
    features: { en: ["Band information", "Music presentation", "Video content", "Responsive page layouts"], km: ["ព័ត៌មានក្រុមតន្ត្រី", "បង្ហាញតន្ត្រី", "មាតិកាវីដេអូ", "ប្លង់ទំព័រឆ្លើយតប"] },
    responsibilities: { en: ["Lead the website project", "Build and style the frontend pages", "Organize band information and media content"], km: ["ដឹកនាំគម្រោងវេបសាយ", "បង្កើត និងរចនាទំព័រ Frontend", "រៀបចំព័ត៌មានក្រុម និងមាតិកាមេឌា"] },
  },
};
