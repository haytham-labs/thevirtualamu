export type FacultyKind =
  | "engineering"
  | "medicine"
  | "arts"
  | "social-sciences"
  | "commerce"
  | "law"
  | "management"
  | "science"
  | "women"
  | "support";

/** A teaching department / faculty, always attached to a map landmark. */
export interface Department {
  id: string;
  name: string;
  shortName: string;
  facultyKind: FacultyKind;
  /** The building on the map this department calls home. */
  landmarkId: string;
  blurb: string;
}

export const DEPARTMENTS: Department[] = [
  {
    id: "computer-engineering",
    name: "Department of Computer Engineering",
    shortName: "Computer Engg.",
    facultyKind: "engineering",
    landmarkId: "zhcet",
    blurb: "Algorithms, systems and a very competitive annual hackathon.",
  },
  {
    id: "mechanical-engineering",
    name: "Department of Mechanical Engineering",
    shortName: "Mechanical",
    facultyKind: "engineering",
    landmarkId: "zhcet",
    blurb: "Workshops, robotics and the loudest lab on campus.",
  },
  {
    id: "electrical-engineering",
    name: "Department of Electrical Engineering",
    shortName: "Electrical",
    facultyKind: "engineering",
    landmarkId: "zhcet",
    blurb: "Power systems, control and a strong core-sector alumni network.",
  },
  {
    id: "civil-engineering",
    name: "Department of Civil Engineering",
    shortName: "Civil",
    facultyKind: "engineering",
    landmarkId: "zhcet",
    blurb: "The builders of bridges, campuses and cities.",
  },
  {
    id: "electronics-engineering",
    name: "Department of Electronics Engineering",
    shortName: "Electronics",
    facultyKind: "engineering",
    landmarkId: "zhcet",
    blurb: "Signals, semiconductors and the chip-design crowd.",
  },
  {
    id: "medicine",
    name: "Jawaharlal Nehru Medical College",
    shortName: "JNMCH",
    facultyKind: "medicine",
    landmarkId: "jnmch",
    blurb: "Clinical training, community health camps and a legendary alumni fraternity.",
  },
  {
    id: "english",
    name: "Department of English",
    shortName: "English",
    facultyKind: "arts",
    landmarkId: "faculty-arts",
    blurb: "Literary societies, little magazines and the annual drama festival.",
  },
  {
    id: "history",
    name: "Department of History",
    shortName: "History",
    facultyKind: "arts",
    landmarkId: "faculty-arts",
    blurb: "Archives, heritage walks and the memory of the Aligarh Movement.",
  },
  {
    id: "economics",
    name: "Department of Economics",
    shortName: "Economics",
    facultyKind: "social-sciences",
    landmarkId: "faculty-social-sciences",
    blurb: "Policy debates, data labs and a growing policy alumni circle.",
  },
  {
    id: "sociology",
    name: "Department of Sociology",
    shortName: "Sociology",
    facultyKind: "social-sciences",
    landmarkId: "faculty-social-sciences",
    blurb: "Fieldwork across Aligarh city and a strong public-research tradition.",
  },
  {
    id: "political-science",
    name: "Department of Political Science",
    shortName: "Pol. Science",
    facultyKind: "social-sciences",
    landmarkId: "faculty-social-sciences",
    blurb: "Debates that run long past the bell.",
  },
  {
    id: "commerce",
    name: "Faculty of Commerce",
    shortName: "Commerce",
    facultyKind: "commerce",
    landmarkId: "faculty-commerce",
    blurb: "Accounting, finance and one of AMU's largest alumni bases.",
  },
  {
    id: "law",
    name: "Faculty of Law",
    shortName: "Law",
    facultyKind: "law",
    landmarkId: "faculty-law",
    blurb: "Moot courts, legal aid camps and a formidable alumni bench.",
  },
  {
    id: "management",
    name: "Faculty of Management Studies & Research",
    shortName: "Management",
    facultyKind: "management",
    landmarkId: "faculty-management",
    blurb: "Case competitions, placements and the AMU founder network.",
  },
  {
    id: "physics",
    name: "Department of Physics",
    shortName: "Physics",
    facultyKind: "science",
    landmarkId: "faculty-science",
    blurb: "Where curiosity is measured in constants.",
  },
  {
    id: "chemistry",
    name: "Department of Chemistry",
    shortName: "Chemistry",
    facultyKind: "science",
    landmarkId: "department-chemistry",
    blurb: "Labs, seminars and a steady stream of research publications.",
  },
  {
    id: "computer-science",
    name: "Department of Computer Science",
    shortName: "Computer Science",
    facultyKind: "science",
    landmarkId: "department-computer-science",
    blurb: "Algorithms, research labs and one of India's oldest CS departments.",
  },
  {
    id: "mathematics",
    name: "Department of Mathematics",
    shortName: "Maths",
    facultyKind: "science",
    landmarkId: "faculty-science",
    blurb: "Proofs, problem sets and quiet brilliance.",
  },
  {
    id: "statistics",
    name: "Department of Statistics & Operations Research",
    shortName: "Statistics",
    facultyKind: "science",
    landmarkId: "faculty-science",
    blurb: "The numbers behind every good campus decision.",
  },
  {
    id: "womens-studies",
    name: "Women's College",
    shortName: "Women's College",
    facultyKind: "women",
    landmarkId: "womens-college",
    blurb: "A pioneering centre of women's education at AMU.",
  },
  {
    id: "library-science",
    name: "Department of Library & Information Science",
    shortName: "Library Science",
    facultyKind: "arts",
    landmarkId: "maulana-azad-library",
    blurb: "Custodians of the archive and the digital catalogue.",
  },
  {
    id: "life-sciences",
    name: "Faculty of Life Sciences",
    shortName: "Life Sciences",
    facultyKind: "science",
    landmarkId: "faculty-life-sciences",
    blurb: "Botany, zoology and the labs where field notes become research.",
  },
  {
    id: "agricultural-sciences",
    name: "Faculty of Agricultural Sciences",
    shortName: "Agricultural Sciences",
    facultyKind: "science",
    landmarkId: "faculty-agricultural-sciences",
    blurb: "Field trials, soil science and a fast-growing agri-tech alumni network.",
  },
  {
    id: "unani-medicine",
    name: "Ajmal Khan Tibbiya College",
    shortName: "Tibbiya",
    facultyKind: "medicine",
    landmarkId: "ajmal-khan-tibbiya",
    blurb: "Unani medicine, a herbal garden and clinical training in the southern campus.",
  },
  {
    id: "theology",
    name: "Faculty of Theology",
    shortName: "Theology",
    facultyKind: "arts",
    landmarkId: "faculty-arts",
    blurb: "Islamic studies, Arabic and the scholarly tradition at the heart of AMU.",
  },
];

export const DEPARTMENTS_BY_ID: Record<string, Department> = Object.fromEntries(
  DEPARTMENTS.map((department) => [department.id, department]),
);

export function getDepartment(id?: string | null): Department | undefined {
  return id ? DEPARTMENTS_BY_ID[id] : undefined;
}

export function departmentsForLandmark(landmarkId: string): Department[] {
  return DEPARTMENTS.filter((department) => department.landmarkId === landmarkId);
}

export const FACULTY_LABEL: Record<FacultyKind, string> = {
  engineering: "Engineering & Technology",
  medicine: "Medicine",
  arts: "Arts & Humanities",
  "social-sciences": "Social Sciences",
  commerce: "Commerce",
  law: "Law",
  management: "Management",
  science: "Sciences",
  women: "Women's College",
  support: "Campus Services",
};
