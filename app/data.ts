import type { NewsImage } from '@/components/NewsImages';
export const news: { id: number; date: string; type: string; title: string; detail: string; link: string; images?: NewsImage[] }[] = [
  { id: 6, date: "November 2026", type: "Milestone", title: "Dr. Balaraman's work crosses 10,000 citations", detail: "Dr. Ekambaram Balaraman's research has now been cited more than 10,000 times, according to Google Scholar.", link: "", images: [{ src: "/images/news/10000-citations.webp", alt: "Poster: E. Balaraman Research Group crosses 10,000 citations on Google Scholar"}] },
  { id: 7, date: "October 2026", type: "Joining", title: "Dr. P. Anandaraj joins as National Postdoctoral Fellow", detail: "Dr. P. Anandaraj (Ph.D. Bharathidasan University, Tamil Nadu) has joined the lab as a National Postdoctoral Fellow (NPDF).", link: "", images: [{ src: "/images/team/present/postdocs/anandaraj.webp", alt: "Dr. P. Anandaraj" }] },
  { id: 1, date: "May 2026", type: "Award", title: "Dr. Balaraman selected for INSA Associate Fellowship (IAF) – 2026", detail: "Dr. Ekambaram Balaraman, Associate Professor and Chair, Department of Chemistry, IISER Tirupati, has been selected as a recipient of the INSA Associate Fellowship (IAF) – 2026 by the Indian National Science Academy.", link: "", images: [{ src: "/images/news/insa-award.webp", alt: "Dr. Ekambaram Balaraman" }] },
  { id: 4, date: "August 2025", type: "Joining", title: "Dr. Bapurao Rupanawar joins as Post-doctoral Fellow", detail: "Dr. Bapurao Rupanawar (Ph.D. NCL-Pune, Post Doc OIST-Japan) has joined the lab as a Post-doctoral Fellow.", link: "", images: [{ src: "/images/team/present/postdocs/bapurao.webp", alt: "Dr. Bapurao Rupanawar" }] },
  { id: 5, date: "July 2025", type: "Joining", title: "Dr. Athira C S and Dr. Anjali Krishna P K join as Postdocs", detail: "Two new post-doctoral fellows have joined from CSIR-NIIST, Kerala.", link: "", images: [{ src: "/images/team/present/postdocs/Athira.webp", alt: "Dr. Athira C S" }, { src: "/images/team/present/postdocs/anjali.webp", alt: "Dr. Anjali Krishna P K" }] },
];

export const awards = [
  "INSA Associate Fellowship (IAF) – 2026 by the Indian National Science Academy",
  "RSC-ChemComm’s Pioneering Investigators – 2023",
  "Selected for DST Coffee Table Book '75 Scientists under 50 – Scientists shaping today's India'",
  "Experienced Researcher Humboldt Research Fellowship (AvH) – 2022",
  "Stanford University’s Top 2% Scientists of the World – 2021 & 2022",
  "MRSI Medal for contributions to Heterogeneous Catalysis – 2021",
  "Swarnajayanti Fellowship from DST-SERB, Govt. of India – 2020",
  "CRSI Bronze Medal – 2020",
  "Elected Member of INYAS, INSA & National Academy of Sciences – 2020",
  "ACS’s Top 3% Highly Cited Authors from India – 2019-2020",
  "The Asian and Oceanian Photochemistry Association (APA) Young Scientist – 2019",
  "Fellow of the Royal Society of Chemistry (FRSC) – 2019",
  "Associate Fellow of Andhra Pradesh Akademi of Sciences (APAS) – 2019",
  "AV Rama Rao (AVRA) Young Scientist Award – 2018",
  "Top Peer Reviewer Award by Publons – 2019"
];

export const team = {
  currentPhd: [
    { name: "Soumya Sree Samal", info: "Ph.D.: August 2022 (PMRF), M. Sc., (Chem), Pondicherry University, Puducherry", email: "soumya_samal@students.iisertirupati.ac.in", image: "/images/team/present/phd/soumya.webp" },
    { name: "Subarna Sukanya Padhy", info: "Ph.D. August 2022 (PMRF), M. Sc., (Chem), Pondicherry University, Puducherry", email: "subarna_padhy@students.iisertirupati.ac.in", image: "/images/team/present/phd/subarna.webp" },
    { name: "Smruti Rekha Padhy", info: "IISER-iPhD, IISER Tirupati", email: "smrutirekha@students.iisertirupati.ac.in", image: "/images/team/present/phd/smruti2.webp" },
    { name: "Abhijith K S", info: "Ph.D. Jan 2023, BSMS (Chem), IISER Tirupati", email: "abhijithks@students.iisertirupati.ac.in", image: "/images/team/present/phd/abhijith.webp" },
    { name: "Chandrakant Gouda", info: "Ph.D. July 2023, M.Sc (Chem), Mangaluru University, Mangaluru", email: "chandrakantgouda@students.iisertirupati.ac.in", image: "/images/team/present/phd/chandrakant.webp" },
    { name: "Palmurukan M. R. Pal", info: "Ph.D. July 2023, M.Sc., M-Tech., (Industrial Catalysis) CUSAT, Kerala", email: "palmurukanmr@students.iisertirupati.ac.in", image: "/images/team/present/phd/palmurukan.webp" },
    { name: "Sanjay A", info: "IPhD 2024, B.Sc - St. Joseph's College (Autonomous) Tiruchirappalli, Tamilnadu", email: "sanjay20242207@students.iisertirupati.ac.in", image: "/images/team/present/phd/Sanjay.webp" },
    { name: "Nanthini P.", info: "Ph.D. Aug 2024, M.Sc (Chem), Bharathidasan University, Tamil Nadu", email: "nanthini20243208@students.iisertirupati.ac.in", image: "/images/team/present/phd/nanthini.webp" },
    { name: "Mahendra D R", info: "Ph.D. Jan 2025, M.Sc (Chem), University of Mysuru, Karnataka", email: "mahendra_20253202@students.iisertirupati.ac.in", image: "/images/team/present/phd/mahendra.webp" },
    { name: "Kumara Raja Mahesh K", info: "Ph.D. Aug 2026, M.Sc (Chem), The Gandhigram Rural Institute, Dindigul, Tamil Nadu", email: "kumararajamahesh20263208@students.iisertirupati.ac.in", image: "/images/team/present/phd/Mahesh.webp" }
  ],
  projectAssociates: [
    { name: "Gowtham Ram K", info: "Project Associate, M.Sc (Chem), Madurai Kamaraj University (MKU), Madurai, Tamil Nadu", email: "gowthamram@students.iisertirupati.ac.in", image: "/images/team/present/phd/Gowtham.webp" },
    { name: "Divyasikha K Sutar", info: "Project Fellow, BS-MS IISER Tirupati 2021-2026", email: "divyasikhaksutar211177@students.iisertirupati.ac.in", image: "/images/team/Alumini/Msc Alumini/Divyasikha.webp" },
    { name: "Sayan Mondal", info: "Project Fellow, BS-MS IISER Tirupati 2021-2026, Master thesis IIT BHU 2025-2026", email: "sayanmondal211078@students.iisertirupati.ac.in", image: "/images/team/present/project/Sayan.webp" }
  ],
  postdocs: [
    { name: "Dr. Sachin S. Gorad", info: "Ph.D. 2024 (IISER-Bhopal), M.Sc. (Org. Chem) Savitribai Phule Pune University Maharashtra", email: "sachinshrimant@labs.iisertirupati.ac.in", image: "/images/team/present/postdocs/sachin.webp" },
    { name: "Dr. Nausad", info: "Ph.D. – IISER Mohali, B.Sc. + M.Sc. – Jamia Millia Islamia Central University", email: "nausadkhan@labs.iisertirupati.ac.in", image: "/images/team/present/postdocs/Nausad.webp" },
    { name: "Dr. Athira C S", info: "Ph.D.: CSIR NIIST, Kerala (2025), MSc: University of Kerala, Kerala (2019)", email: "athiracs@labs.iisertirupati.ac.in", image: "/images/team/present/postdocs/Athira.webp" },
    { name: "Dr. Anjali Krishna P K", info: "Ph.D.: CSIR-NIIST, Thiruvananthapuram, Kerala (2024), MSc: NIT Tiruchirappalli, Tamilnadu (2017)", email: "anjalikrishna@labs.iisertirupati.ac.in", image: "/images/team/present/postdocs/anjali.webp" },
    { name: "Dr. Bapurao Rupanawar", info: "Ph.D. NCL-Pune, Feb 2022, Post Doc -OIST-Japan July 2022-Aug 2025, State- Maharashtra", email: "bapuraorupanawar@labs.iisertirupati.ac.in", image: "/images/team/present/postdocs/bapurao.webp" },
    { name: "Dr. Bikash Ranjan Isaac", info: "Ph.D. IISER Tirupati 2026, M.Sc. Berhampur University 2018", email: "bikashisaac@students.iisertirupati.ac.in", image: "/images/team/present/postdocs/Bikash.webp" },
    { name: "Dr. P. Anandaraj", info: "National Postdoctoral Fellow (NPDF), Ph.D.: Bharathidasan University - Tamil Nadu (2024), M.Sc.: National College - Tiruchirappalli (2018)", email: "anandaraj@labs.iisertirupati.ac.in", image: "/images/team/present/postdocs/anandaraj.webp" }
  ],
  masters: [
    { name: "Suyog Andhare", info: "MS, IISER Tirupati (2026)", email: "suyog_20221147@students.iisertirupati.ac.in", image: "/images/team/present/masters/suyog-2026.webp" },
    { name: "Kavya", info: "MS, IISER Tirupati (2026)", email: "mothukuri_20221091@students.iisertirupati.ac.in", image: "/images/team/present/masters/Kavya.webp" },
    { name: "Ayesha", info: "MS, IISER Tirupati (2026)", email: "aysha_20221020@students.iisertirupati.ac.in", image: "/images/team/present/masters/ayesha.webp" },
    { name: "Subham Ghosh", info: "MS, B.Sc (Hons.) (Chem), Banaras Hindu University, Varanasi", email: "subham20255208@students.iisertirupati.ac.in", image: "/images/team/present/masters/Shubham.webp" },
    { name: "Dheeksha", info: "MS, B.Sc (Chem), SDNB Vaishnav College, Chromepet, Chennai", email: "dheeksha20255202@students.iisertirupati.ac.in", image: "/images/team/present/masters/Dheeksha.webp" },
    { name: "Md. Oruz Iqbal", info: "MS, iPhD 2024, B.Sc (Hons.) (Chem), Oriental College, Patliputra University", email: "oruziqbal20242205@students.iisertirupati.ac.in", image: "/images/team/present/masters/urus.webp" },
  ],
  semesterProject: [
    { name: "Suyog Andhare", info: "Semester Project, IISER Tirupati (2026)", email: "suyog_20221147@students.iisertirupati.ac.in", image: "/images/team/present/masters/suyog-2026.webp" },
    { name: "Kavya", info: "Semester Project, IISER Tirupati (2026)", email: "mothukuri_20221091@students.iisertirupati.ac.in", image: "/images/team/present/masters/Kavya.webp" },
    { name: "Ayesha", info: "Semester Project, IISER Tirupati (2026)", email: "aysha_20221020@students.iisertirupati.ac.in", image: "/images/team/present/masters/ayesha.webp" },
  ],
  alumniPhd: [
    { name: "Dr. Manoj K. Sahoo", thesis: "Visible mediated photoredox catalytic Dehydrogenation and C-H arylation reactions", duration: "2013-2018", present: "Post-doctoral Studies at UNIST, South Korea", image: "/images/team/Alumini/Phd Alumini/Dr. MANOJ K. SAHOO.webp" },
    { name: "Dr. Garima Jaiswal", thesis: "Transition metal based nanocatalysts for (de)-hydrogenation reactions", duration: "2013-2018", present: "Research Scientist at HPCL, Bengaluru", image: "/images/team/Alumini/Phd Alumini/Dr. GARIMA JAISWAL.webp" },
    { name: "Dr. Vinod G. Landge", thesis: "Transition-metal catalyzed C-H bond alkynylation", duration: "2014-2019", present: "Research Scientist at USA", image: "/images/team/Alumini/Phd Alumini/Dr. VINOD G. LANDGE.webp" },
    { name: "Dr. Siba P. Midya", thesis: "Transition metal catalyzed (de)hydrogenative C-C and C-N bond formation", duration: "2014-2019", present: "DST-Inspire Faculty at IACS, Kolkata", image: "/images/team/Alumini/Phd Alumini/Dr. SIBA P. MIDYA.webp" },
    { name: "Dr. Jagannath Rana", thesis: "Earth-abundant metal catalyzed C-N bond activation of amides and alkylation reactions using alcohols", duration: "2015-2019", present: "Post-doctoral Studies at IISER Bhopal", image: "/images/team/Alumini/Phd Alumini/Dr. JAGANNATH RANA.webp" },
    { name: "Dr. Akash Mondal", thesis: "Manganese catalysed dehydrogenative C-C and C-N bond formation", duration: "2016-2022", present: "Post-doctoral Studies at IISER, Kolkata", image: "/images/team/Alumini/Phd Alumini/Dr. AKASH MONDAL.webp" },
    { name: "Dr. Subaramanian M", thesis: "Non-precious metal catalysis for the dehydrogenation and related reactions", duration: "2017-2022", present: "R&D", image: "/images/team/Alumini/Phd Alumini/Dr. SUBARAMANIAN M.webp" },
    { name: "Dr. Vinita Yadav", thesis: "Earth-abundant metal catalyzed C-C and C-N bond forming reactions using alcohols to access olefin and indole scaffolds", duration: "2017-2022", image: "/images/team/Alumini/Phd Alumini/Dr. VINITA YADAV.webp" },
    { name: "Dr. Rohit Kumar", thesis: "Dehydrogenative C-C and C-N Bond Forming Reactions and Electrochemical N2 Activation Under Molecular Cobalt Catalysis", duration: "2018-2024", present: "Post Doc at IIT Kharagpur", image: "/images/team/Alumini/Phd Alumini/Dr. ROHIT KUMAR.webp" },
    { name: "Dr. Sivakumar G", thesis: "Transition-metal catalyzed acceptorless dehydrogenation and related reactions in sustainable chemical synthesis", duration: "2019-2024", present: "Post-doctoral studies at Weizmann Institute of Science, Israel", image: "/images/team/Alumini/Phd Alumini/Dr. SIVAKUMAR G.webp" },
    { name: "Dr. Reshma Babu", thesis: "3d-Transition Metal Catalyzed Acceptorless Alcohol Dehydrogenation and Related Reactions", duration: "2019-2024", image: "/images/team/Alumini/Phd Alumini/Dr. RESHMA BABU.webp" }
  ],
  alumniPostdoc: [
    { name: "Dr. M. Sivaprakash", info: "Ph.D. 2023 (Central University of Tamil Nadu), M.Sc. (Chem) Bharathiyar University Coimbatore", duration: "Apr 2023 – 2024", image: "/images/team/Alumini/Postdoc alumini/Sivaprakash.webp" },
    { name: "Dr. Rohit Kumar", info: "Ph.D. 2024 (IISER Tirupati), B.Sc., (Chem), Central University, Bihar (iPhD)", duration: "2024 – 2025", image: "/images/team/Alumini/Postdoc alumini/Dr. ROHIT KUMAR.webp" },
  ],
  alumniMsc: [
    { name: "Mr. Thomas Abraham", institution: "Mahatma Gandhi University, Kerala", year: "2014" },
    { name: "Mr. T. Sulfikarali", institution: "University of Calicut, Kerala", year: "2015" },
    { name: "Mr. B. Aswin", institution: "Mahatma Gandhi University, Kerala", year: "2015" },
    { name: "Ms. Ahalya P. Murali", institution: "Mahatma Gandhi University, Kerala", year: "2015" },
    { name: "Mr. B. Lakshmi Narayanan", institution: "Madurai Kamaraj University, Madurai", year: "2015" },
    { name: "Mr. K. Nishad", institution: "Mahatma Gandhi University, Kerala", year: "2016" },
    { name: "Mr. Vinit Kumar", institution: "S. P. Pune University, Pune", year: "2017" },
    { name: "Ms. Ayisha Parveen", institution: "Mahatma Gandhi University, Kerala", year: "2017" },
    { name: "Mr. Sopan K. Pralhad", institution: "S. P. Pune University, Pune", year: "2017" },
    { name: "Ms. Ayesha Begum", institution: "Department of Chemistry, VIT University, Vellore", year: "2017" },
    { name: "Ms. Pragya Dangarh", institution: "Shri Govindram Seksaria Institute of Technology & Science, Indore", year: "2018" },
    { name: "Ms. Himani Chouhan", institution: "Shri Govindram Seksaria Institute of Technology & Science, Indore", year: "2018" },
    { name: "Ms. Reshma Babu", institution: "Mahatma Gandhi University, Kerala", year: "2018" },
    { name: "Mr. Palmurukan", institution: "Cochin Institute of Science and Technology, Kerala (1 year M.Tech Thesis)", year: "2018-2019" },
    { name: "Mr. Jessin K. Babu", institution: "Indian Institute of Science Education and Research (IISER) Tirupati", year: "2020" },
    { name: "Mr. Abhijith K S", institution: "Indian Institute of Science Education and Research (IISER) Tirupati", year: "2021" },
    { name: "Mr. Athul Joseph", institution: "Indian Institute of Science Education and Research (IISER) Tirupati", year: "2021" },
    { name: "Ms. Anagha K. S.", institution: "Indian Institute of Science Education and Research (IISER) Tirupati", year: "Jul 2021 – Jul 2022" },
    { name: "Mr. Darshan H.", institution: "Indian Institute of Science Education and Research (IISER) Tirupati", year: "Jul 2021 – Jul 2022" },
    { name: "Mr. Athul Krishnan", institution: "Indian Institute of Science Education and Research (IISER) Tirupati", year: "Aug 2021 – Jul 2023" },
    { name: "Mr. Stephin Sebastian", institution: "Indian Institute of Science Education and Research (IISER) Tirupati", year: "Aug 2022 – Jul 2023" },
    { name: "Ms. Merrin Babu", institution: "Indian Institute of Science Education and Research (IISER) Tirupati", year: "Aug 2022 – Jul 2023" },
    { name: "Mr. Vishnu Prasanth", institution: "Mahatma Gandhi University, Kerala", year: "2023" },
    { name: "Ms. K B Tejaswini", institution: "Indian Institute of Science Education and Research (IISER) Tirupati", year: "Jul 2023 – 2024" },
    { name: "Ms. Gopika Gopakumar", institution: "Mahatma Gandhi University, Kerala", year: "Feb 2024 – Jul 2024" },
    { name: "Ms. Salini S", institution: "Gandhi University, Kerala", year: "Feb 2024 – Jul 2024" },
    { name: "Ms. Anuja Joy", institution: "Mahatma Gandhi University, Kerala", year: "Feb 2024 – Jul 2024" },
    { name: "Mr. Soumik Roy", institution: "Indian Institute of Science Education and Research (IISER) Tirupati", year: "May 2024 – 2025" },
    { name: "Ms. Navyasri M.", institution: "Indian Institute of Science Education and Research (IISER) Tirupati", year: "Aug 2024 – 2025" },
    { name: "Ms. Divyasikha Sutar", institution: "Indian Institute of Science Education and Research (IISER) Tirupati", year: "Aug 2025 – 2026", image: "/images/team/Alumini/Msc Alumini/Divyasikha.webp" },
    { name: "Ms. Lavanya", institution: "Indian Institute of Science Education and Research (IISER) Tirupati", year: "Aug 2025 – 2026", image: "/images/team/Alumini/Msc Alumini/Lavanya.webp", email: "laana23g@gmail.com" },
    { name: "Ms. Shahma Sujeer", institution: "Indian Institute of Science Education and Research (IISER) Tirupati", year: "Aug 2025 – 2026", image: "/images/team/Alumini/Msc Alumini/Shahma.webp", email: "shahmasujeer44@gmail.com" }
  ],
  alumniBtech: [
    { name: "Mr. Varun Kant", institution: "IIT Roorkee" },
    { name: "Mr. Ashwin Sahay", institution: "BITS Pilani, K.K. Birla Goa Campus" },
    { name: "Mr. Chinmay H. Shewale", institution: "ICT Mumbai" }
  ],
  alumniProjectFellows: [
    { name: "Dr. A. Nandakumar", duration: "Jan 2015 – Jul 2015 & Feb 2018 – Jul 2018" },
    { name: "Mr. Ketan Wadekar", duration: "Jan 2016 – Jul 2016" },
    { name: "Mr. M. Subaramanian", duration: "Feb 2016 – Jan 2017" },
    { name: "Dr. Alok K. Tripati", duration: "Jul 2016 – Feb 2017" },
    { name: "Mr. M. Prabhu", duration: "Feb 2017 – Jan 2018" },
    { name: "Mr. Saravanakumar", duration: "Jul 2017 – Nov 2018" },
    { name: "Ms. Samrin Shaikh", duration: "Jan 2018 – Dec 2018" },
    { name: "Mr. G. Sivakumar", duration: "Feb 2018 – Nov 2018" },
    { name: "Mr. Krishna Borde", duration: "Feb 2018 – Nov 2018" },
    { name: "Dr. Melad Shaikh (N-PDF)", duration: "Jun 2019 – Dec 2021" },
    { name: "Mr. Palmurukan M.R.", duration: "Jul 2019 – Jul 2023" },
    { name: "Ms. Subarna Sukanya Padhy", duration: "Jul 2021 – Jul 2022" },
    { name: "Ms. Pritha Saha", duration: "Jul 2021 – Jul 2022" },
    { name: "Ms. Soumya Sree Samal", duration: "Jul 2021 – Jul 2022" },
    { name: "Mr. Chandrakant Gouda", duration: "Jul 2021 – Jul 2023" },
    { name: "Dr. Madhu N. (RA)", duration: "Sep 2021 – Jul 2022" },
    { name: "Dr. Shantimoy Khilari (RA)", duration: "Sep 2021 – Aug 2022" },
    { name: "Dr. Rajib Kumar Singha (RA)", duration: "Oct 2021 – Feb 2022" },
    { name: "Mr. Abhijith K S", duration: "Jun 2022 – Dec 2022" },
    { name: "Dr. Madhu N. (N-PDF)", duration: "Oct 2022 – 2024" },
    { name: "Mr. Veerahari Shankar", duration: "Nov 2022 – Dec 2023" },
    { name: "Dr. Ankit Kumar Srivastav", duration: "Feb 2023 – Dec 2023" },
    { name: "Dr. M. Sivaprakash", duration: "Apr 2023 – 2024" },
    { name: "Mr. Veerahari", duration: "Project Fellow" },
    { name: "Dr. Sivakumar G", duration: "Jan 2024 – 2025" },
    { name: "Dr. Rohit Kumar", duration: "Dec 2024 – 2025" }
  ],
  alumniSemester: [
    { name: "Mr. Rajasekhar Pathi", batch: "BSMS-2016", duration: "May 2019 – Dec 2020" },
    { name: "Mr. Amartya Bera", batch: "BSMS-2017", duration: "May 2019 – Mar 2020" },
    { name: "Mr. Triptesh Kumar Roy", batch: "BSMS-2018", duration: "May 2019 – Mar 2020" },
    { name: "Ms. Divya Putta", batch: "BSMS-2018", duration: "May 2019 – Jun 2019" },
    { name: "Ms. Anagha K. S.", batch: "BSMS-2017", duration: "Jan 2021 – Jul 2021" },
    { name: "Mr. Darshan H.", batch: "BSMS-2017", duration: "Jan 2021 – Jul 2021" },
    { name: "Mr. Athul Krishnan", batch: "BSMS-2018", duration: "Aug 2021 – Jul 2022" },
    { name: "Mr. Hariharan T.", batch: "BSMS-2019", duration: "Aug 2022 – Dec 2022" },
    { name: "Ms. Payal Thakur", batch: "BSMS-2019", duration: "Aug 2022 – Jul 2023" },
    { name: "Ms. Hridya B", batch: "BSMS-2019", duration: "Aug 2022 – Jul 2023" },
    { name: "Ms. Rupali Sahu", batch: "BSMS-2019", duration: "Jan 2023 – Jul 2023" },
    { name: "Ms. Sreelakshmi", batch: "BSMS-2019", duration: "Jan 2023 – Jul 2023" },
    { name: "Mr. Soumik Roy", batch: "BSMS-2020", duration: "May 2023 – Jul 2024" },
    { name: "Mr. Annal Baisil", batch: "BSMS-2020", duration: "Jun 2024 – Jul 2024" }
  ],
  alumniLabRotation: [
    { name: "Ms. A. Anagha Varma", batch: "iPhD-2019", duration: "Aug 2019 – Nov 2019" },
    { name: "Ms. Romel Gautam", batch: "iPhD-2018", duration: "Jan 2020 – Jun 2020" },
    { name: "Mr. Ashutosh Panigrahi", batch: "iPhD-2019", duration: "Jan 2020 – Dec 2020" },
    { name: "Mr. Prabhakar Bhardwaj", batch: "iPhD-2019", duration: "Jan 2019 – Jun 2020" },
    { name: "Ms. Smruti Rekha Padhy", batch: "iPhD-2021", duration: "Jun 2022 – Jul 2023" },
    { name: "Ms. Debomitra Mallik", batch: "iPhD-2024", duration: "Aug 2024 – Dec 2024" },
    { name: "Mr. Sanjay A.", batch: "iPhD-2024", duration: "Jan 2022 – Dec 2022" }
  ]
};

export const patents = {
  iiser: [
    { id: "33", title: "Low-dimensional hybrid organic-inorganic perovskites, process for the preparation and electrochemical applications", year: "2024", authors: "E. Balaraman, Vijayamohanan K. Pillai, Rohit Kumar and Soumya S. Samal", number: "202441074171" },
    { id: "32", title: "A novel synthesis of N-methoxymethyl benzamides and application thereof", year: "2024", authors: "E. Balaraman, R. Babu, G. Sivakumar and Soumya S. Samal", number: "202441072346" },
    { id: "31", title: "Phosphine-free cobalt-(II) complexes for dehydrogenative C-C coupling reactions using alcohols", year: "2024", authors: "E. Balaraman and Rohit Kumar", number: "202441056658" },
    { id: "30", title: "An electrochemical process for selective conversion of CO2 to value-added 1,2-diol", year: "2024", authors: "Vijayamohanan K. Pillai, E. Balaraman, Bikash R. Isaac and Soumya S. Samal", number: "202441049165" },
    { id: "29", title: "Cobalt-(II) complexes bearing N,N-bidentate ligand: Preparation process and synthetic applications", year: "2024", authors: "E. Balaraman and Rohit Kumar", number: "202441043507" },
    { id: "28", title: "A process for the preparation of selective β-deuterated branched ketones", year: "2024", authors: "E. Balaraman, M. Subaramanian and C. Gouda", number: "202441036792" }
  ],
  industry: [
    { id: "27", title: "Catalytic process for CO2 to value-added functional polycarbonate", year: "2024", authors: "E. Balaraman, T. Nandakumar, Sanjeev Kumar, Pankaj Kumar, V. Shankar and Smruti R. Padhay", number: "202441051717", coapplicant: "GAIL (INDIA) Ltd" },
    { id: "26", title: "MAX-phase stabilized Mn-based nanocatalyst and method for preparation thereof", year: "2023", authors: "E. Balaraman, D. Nag, Pratik S Dash, A. Ghosh, M. Shaikh, G. Sivakumar and Palmurukan M. Ramar", number: "202331071232", coapplicant: "Tata Steel Ltd" }
  ],
  grantedUS: [
    { title: "Phosphine free cobalt based catalyst, process for preparation and use thereof", number: "US Patent App. 16/644,850", authors: "E. Balaraman, S. P Midya, V. G. Landge" },
    { title: "Palladium (II)-catalyzed γC (sp3)-H alkynylation of amines", number: "US Patent 10,787,418", authors: "E. Balaraman, V. G Landge, A. Mondal" },
    { title: "Phenanthroline based pincer complexes useful as catalysts for the preparation of methanol from carbondioxide", number: "US Patent 10,758,896; 10,449,529", authors: "E. Balaraman, V. G Landge, S. P Midya, M. K Sahoo, G. Jaiswal" },
    { title: "Cobalt complexes, process for preparation and use thereof", number: "US Patent App. 16/620,125", authors: "S. Chinnathambi, E. Balaraman, N. V Gorantla, S. P Midya" },
    { title: "Magnetically separable iron-based heterogeneous catalysts for dehydrogenation of alcohols and amines", number: "US Patent 10,335,775", authors: "E. Balaraman, D. Jagadeesan, G. Jaiswal, S. P. Borikar" },
    { title: "Quinoline derivatives and preparation thereof", number: "US Patent 10,227,355", authors: "E. Balaraman, S. P. Midya and G. Jaiswal" },
    { title: "Catalytic hydrogenation process for the synthesis of terminal diols from terminal dialkyl aliphatic esters", number: "US Patent 9,944,579", authors: "E. Balaraman, M. K Sahoo" }
  ]
};

// Shown on the Research page once filled in (each section stays hidden while its list is empty).
export const facilities: { name: string; detail?: string }[] = [];
export const funding: { agency: string; title?: string; years?: string }[] = [];

export const piBio = [
  { year: '1997 - 2000', role: 'Bachelor of Science (Chemistry)', institution: 'University of Madras (Aringer Anna Arts College, Cheyyar, Chennai)' },
  { year: '2000 - 2002', role: 'Master of Science (Chemistry)', institution: 'University of Madras (R.K.M. Vivekananda College, Chennai)' },
  { year: '2002 - 2008', role: 'Doctor of Philosophy (Ph.D.)', institution: 'Central University of Hyderabad, Hyderabad', details: 'Thesis: Investigations on Organophosphonates and Modified BINOLs: Catalytic Hydrophosphonylation, Hydroamination, Asymmetric Reduction and Allylation of Unsaturated Systems (Mentor: Prof. K. C. Kumara Swamy)' },
  { year: '2008 - 2012', role: 'Post-Doctoral Fellow', institution: 'Weizmann Institute of Science, ISRAEL', details: 'Department of Organic Chemistry' },
  { year: '2012 - 2013', role: 'Research Assistant Professor', institution: 'SRM Research Institute, SRM University, Chennai' },
  { year: '2013 - 2018', role: 'Senior Scientist (E-1)', institution: 'Organic Chemistry Division, CSIR-National Chemical Laboratory (CSIR-NCL), Pune' },
  { year: '2018 - 2022', role: 'Assistant Professor', institution: 'Department of Chemistry, IISER Tirupati' },
  { year: '2022 - Present', role: 'Associate Professor & Chair', institution: 'Department of Chemistry, IISER Tirupati' }
];

export const piStats = {
  // Single source for site-wide stats. Update from Google Scholar; publications = highest id in publications_master.ts.
  publications: 119,
  researchArticles: 90,
  reviewArticles: 9,
  bookChapters: 5,
  hIndex: 54,
  citations: 10008,
  // Counts granted numbers only: "US Patent App." entries are applications, and one entry lists two patents.
  grantedUSPatents: patents.grantedUS
    .filter((p) => !p.number.includes('App.'))
    .reduce((n, p) => n + p.number.split(';').length, 0),
  // Counted from the team lists above, so they always match the People and Alumni pages
  phdCompleted: team.alumniPhd.length,
  phdPursuing: team.currentPhd.length,
  currentPostdocs: team.postdocs.length,
  mscAlumni: team.alumniMsc.length,
  formerProjectFellows: team.alumniProjectFellows.length,
  googleScholar: 'https://scholar.google.com/citations?user=8slXPm4AAAAJ&hl=en',
  orcid: '0000-0001-9248-2809',
  scopusId: '6504655693',
  twitter: 'https://x.com/EbLabgroup',
  linkedin: 'https://www.linkedin.com/in/ekambaram-balaraman-4a11293a/',
  phone: '',
  emails: ['eb.raman@iisertirupati.ac.in', 'balaramanekambaram@gmail.com'],
};

export const opportunities = "Our group works in the areas of Organic/Organometallic Chemistry and Sustainable Catalysis...";
export const cvLink = "https://drive.google.com/file/d/1WabSXluzO3DFCPj94AllohaI24ZrqSdS/view?usp=sharing";
