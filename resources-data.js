/* ═══════════════ PMT Hub: resources catalog ═══════════════
   This is the only file you edit when you add a resource.

   1. Upload the file itself into the "resources" folder of the repo.
   2. Add its name below.

   Question papers: just add the file name to RES_PAPERS.
     Name pattern:  code + session + optional page number
       prt863-2021.jpg      PRT 863, session 2020/2021
       lit802-2526-1.jpg    page 1 of LIT 802, session 2025/2026  (page 2 ends in -2)
     The first two digits of the session are the start year, the last two are the end year.
     Papers with several pages become one row and download together.

   Textbooks and other material: add a line to RES_OTHER (see the examples).
     id       a short, permanent code. Textbooks TB-001, TB-002, other material MT-001, MT-002.
              Never reuse an id.
     type     'Textbook' or 'Material' (any other word also works and gets its own filter button)
     file     the exact file name inside the resources folder
     by       optional, the author
     course   optional, e.g. 'LIT 803'
*/

const RES_FOLDER = 'resources/';

/* Course names show under the paper title. Add the ones you know. */
const RES_COURSES = {
  'ENG 801': 'Advanced Engineering Mathematics',
  'ENS 801': 'Entrepreneurship and Management',
  'IMT 815': 'Financial Management in IT',
  'LIT 804': 'Leadership & Organizational Behaviour',
  'LIT 802': 'Operations & Supply Chain Management',
  'MGT 801': 'Theories and Principles of Management',
  'MGT 802': 'Managerial Economics',
  'MGT 803': 'Management and Research',
  'MGT 804': 'Industrial Location Analysis',
  'MGT 807': 'Applied Quantitative Business Techniques',
  'MGT 808': 'Management Information System',
  'MGT 809': 'Microeconomic Analysis',
  'MGT 817': 'Human Resource Management',
  'MGT 822': 'Managerial Economics',
  'MGT 823': 'Operations Management',
  'MGT 831': 'Cross Cultural Management',
  'MGT 833': 'Learning and Adapting New Technologies',
  'MGT 847': 'Procurement Process & Practice',
  'MGT 848': 'Operations Research',
  'MGT 855': 'Global Procurement and Contract Administration',
  'MGT 864': 'International Business',
  'PMT 708': 'Manufacturing Technology',
  'PMT 801': 'Basic Fundamentals of Project Management Software',
  'PMT 805': 'Fundamentals of Engineering Project Management',
  'PMT 806': 'Computer Principles and Application in Project Management',
  'PMT 809': 'Enterprise Planning Systems & Computer-Aided Design',
  'PMT 810': 'Engineering Project Design Management',
  'PMT 811': 'Project Risk and Safety Management',
  'PMT 814': 'Emerging Technologies Applications in Project Management',
  'PMT 816': 'Commercial Management of Construction',
  'PMT 818': 'Design Economics & Cost Planning',
  'PMT 824': 'Fundamentals of Project Monitoring and Evaluation',
  'PMT 826': 'Facility Maintenance & Sustainability',
  'PMT 828': 'Project Management System Design and Architecture',
  'PMT 837': 'Virtual Project Management',
  'PRT 801': 'Project Safety and Risk Management',
  'PRT 809': 'Computer Application in Project Management',
  'PRT 813': 'Business Policy and Law',
  'PRT 821': 'Quality Assurance and Reliability',
  'PRT 829': 'Productivity Management',
  'PRT 851': 'Process Design and Evaluation',
  'PRT 856': 'Advanced Process Design',
  'PRT 861': 'Finanaicl Accounting',
  'PRT 863': 'Contract Law and Administration',
  'PRT 868': 'Industrial Engineering/Production Management'
};

const RES_PAPERS = [
  'eng801-1617.jpg',
  'eng801-1920.jpg',
  'ens801-1718.jpg',
  'imt815-1718.jpg',
  'lit802-2425.jpg',
  'lit802-2526-1.jpg',
  'lit802-2526-2.jpg',
  'lit804-2526.jpg',
  'mgt801-1617.jpg',
  'mgt802-1718.jpg',
  'mgt803-1516.jpg',
  'mgt804-1819.jpg',
  'mgt807-1617.jpg',
  'mgt808-1819.jpg',
  'mgt809-1617.jpg',
  'mgt817-1617.jpg',
  'mgt822-1819.jpg',
  'mgt823-1920.jpg',
  'mgt831-1617.jpg',
  'mgt833-1617-1.jpg',
  'mgt833-1617-2.jpg',
  'mgt847-1920.jpg',
  'mgt848-1718.jpg',
  'mgt855-1920.jpg',
  'mgt864-1819.jpg',
  'pmt708-1920.jpg',
  'pmt801-2324.jpg',
  'pmt801-2425.jpg',
  'pmt805-2425.jpg',
  'pmt806-2526.jpg',
  'pmt809-2324.jpg',
  'pmt810-2324.jpg',
  'pmt811-2425.jpg',
  'pmt814-2324.jpg',
  'pmt816-2425.jpg',
  'pmt818-2526.jpg',
  'pmt824-2425.jpg',
  'pmt826-2425.jpg',
  'pmt828-2526.jpg',
  'pmt837-2425.jpg',
  'prt801-1617.jpg',
  'prt809-1617.jpg',
  'prt809-1819.jpg',
  'prt809-2021.jpg',
  'prt813-1617.jpg',
  'prt813-1819.jpg',
  'prt821-2021.jpg',
  'prt829-1617.jpg',
  'prt851-1920.jpg',
  'prt856-1718-1.jpg',
  'prt856-1718-2.jpg',
  'prt856-1819.jpg',
  'prt861-2223-1.jpg',
  'prt861-2223-2.jpg',
  'prt863-1617.jpg',
  'prt863-1819.jpg',
  'prt863-2021.jpg',
  'prt868-1718-1.jpg',
  'prt868-1718-2.jpg'
];

const RES_OTHER = [
  { id: 'TB-001', type: 'Textbook', title: 'Operations Research', by: 'J K Sharma',
    file: 'tb001-operations research-jk sharma.pdf' },
  { id: 'TB-002', type: 'Textbook', title: 'Operations Research: Applications and Algorithms', by: 'Wayne L. Winston',
    file: 'tb002-operations research applications and algorithms-wayne l winston.pdf' }
];
