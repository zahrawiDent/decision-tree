import type { DecisionNode, DecisionTree } from './decisionTreeTypes';

export const decisionNodes: DecisionTree = {
  // Endodontics Decision Tree
  'endo-initial': {
    id: 'endo-initial',
    type: 'question',
    specialty: 'endodontics',
    title: 'Initial Endodontic Assessment',
    question: 'What is the primary presenting symptom?',
    options: [
      {
        id: 'spontaneous-pain',
        label: 'Spontaneous pain',
        description: 'Patient reports unprovoked pain',
        nextNodeId: 'endo-vitality-test'
      },
      {
        id: 'pain-on-biting',
        label: 'Pain on biting/percussion',
        description: 'Pain occurs only when pressure applied',
        nextNodeId: 'endo-percussion-positive'
      },
      {
        id: 'no-symptoms',
        label: 'No symptoms',
        description: 'Asymptomatic tooth with radiographic findings',
        nextNodeId: 'endo-radiographic'
      }
    ]
  },

  'endo-vitality-test': {
    id: 'endo-vitality-test',
    type: 'question',
    specialty: 'endodontics',
    title: 'Pulp Vitality Assessment',
    question: 'What is the response to vitality testing?',
    options: [
      {
        id: 'no-response',
        label: 'No response to cold/electric test',
        nextNodeId: 'endo-rct-recommendation'
      },
      {
        id: 'exaggerated-response',
        label: 'Exaggerated/prolonged response',
        nextNodeId: 'endo-irreversible-pulpitis'
      },
      {
        id: 'normal-response',
        label: 'Normal response',
        nextNodeId: 'endo-conservative-treatment'
      }
    ]
  },

  'endo-irreversible-pulpitis': {
    id: 'endo-irreversible-pulpitis',
    type: 'recommendation',
    specialty: 'endodontics',
    title: 'Irreversible Pulpitis Treatment',
    recommendation: {
      name: 'Root Canal Treatment (Urgent)',
      description: 'Immediate endodontic treatment for irreversible pulpitis',
      procedure: [
        'Pain management with analgesics',
        'Local anesthesia (may require intraosseous injection)',
        'Rubber dam isolation',
        'Access cavity preparation',
        'Pulp extirpation and initial debridement',
        'Thorough irrigation with sodium hypochlorite',
        'Temporary restoration',
        'Schedule completion appointment'
      ],
      contraindications: [
        'Unrestorable tooth structure',
        'Vertical root fracture',
        'Severe periodontal disease'
      ],
      alternatives: ['Extraction with immediate pain relief'],
      followUp: 'Complete RCT within 2 weeks, permanent restoration within 4 weeks',
      evidenceLevel: 'A',
      references: [
        'AAE Guidelines for Endodontic Treatment (2016)',
        'Cochrane Review: Pulpitis Treatment Outcomes'
      ]
    },
    evidenceLevel: 'A'
  },

  'endo-conservative-treatment': {
    id: 'endo-conservative-treatment',
    type: 'recommendation',
    specialty: 'endodontics',
    title: 'Conservative Pulp Treatment',
    recommendation: {
      name: 'Vital Pulp Therapy',
      description: 'Conservative treatment to preserve vital pulp tissue',
      procedure: [
        'Local anesthesia administration',
        'Rubber dam isolation',
        'Caries removal with minimal pulp exposure',
        'Indirect pulp capping with calcium hydroxide or MTA',
        'Permanent restoration placement',
        'Patient education on symptoms to monitor'
      ],
      contraindications: [
        'Signs of irreversible pulpitis',
        'Periapical pathology',
        'Internal resorption'
      ],
      alternatives: ['Root canal treatment if symptoms develop'],
      followUp: 'Clinical and radiographic evaluation at 3, 6, and 12 months',
      evidenceLevel: 'B',
      references: [
        'International Association of Dental Traumatology Guidelines',
        'Systematic Review: Vital Pulp Therapy Success Rates (2018)'
      ]
    },
    evidenceLevel: 'B'
  },

  'endo-rct-recommendation': {
    id: 'endo-rct-recommendation',
    type: 'recommendation',
    specialty: 'endodontics',
    title: 'Root Canal Treatment',
    recommendation: {
      name: 'Root Canal Treatment (RCT)',
      description: 'Complete endodontic treatment with obturation',
      procedure: [
        'Local anesthesia administration',
        'Rubber dam isolation',
        'Access cavity preparation',
        'Canal location and negotiation',
        'Working length determination',
        'Cleaning and shaping with irrigation',
        'Canal obturation with gutta-percha',
        'Temporary or permanent restoration'
      ],
      contraindications: [
        'Unrestorable tooth',
        'Vertical root fracture',
        'Inadequate bone support',
        'Patient unable to maintain oral hygiene'
      ],
      alternatives: ['Extraction', 'Pulp capping (if vital)'],
      followUp: 'Clinical and radiographic evaluation at 6 months and 1 year',
      evidenceLevel: 'A',
      references: [
        'AAE Position Statement on RCT Success Rates',
        'Cochrane Review: RCT vs Extraction (2014)'
      ]
    },
    evidenceLevel: 'A'
  },

  'endo-percussion-positive': {
    id: 'endo-percussion-positive',
    type: 'question',
    specialty: 'endodontics',
    title: 'Percussion Pain Assessment',
    question: 'Is there associated swelling or sinus tract?',
    options: [
      {
        id: 'with-swelling',
        label: 'Yes, swelling present',
        description: 'Acute apical abscess with swelling',
        nextNodeId: 'endo-acute-abscess'
      },
      {
        id: 'no-swelling',
        label: 'No swelling',
        description: 'Chronic apical periodontitis',
        nextNodeId: 'endo-chronic-periodontitis'
      }
    ]
  },

  'endo-radiographic': {
    id: 'endo-radiographic',
    type: 'question',
    specialty: 'endodontics',
    title: 'Radiographic Assessment',
    question: 'What are the radiographic findings?',
    options: [
      {
        id: 'periapical-lesion',
        label: 'Periapical radiolucency',
        description: 'Apical periodontitis present',
        nextNodeId: 'endo-rct-recommendation'
      },
      {
        id: 'internal-resorption',
        label: 'Internal resorption',
        description: 'Resorptive defect visible',
        nextNodeId: 'endo-resorption-treatment'
      },
      {
        id: 'normal-radiograph',
        label: 'Normal radiograph',
        description: 'No pathological findings',
        nextNodeId: 'endo-monitor'
      }
    ]
  },

  'endo-acute-abscess': {
    id: 'endo-acute-abscess',
    type: 'recommendation',
    specialty: 'endodontics',
    title: 'Acute Apical Abscess Treatment',
    recommendation: {
      name: 'Emergency Endodontic Treatment',
      description: 'Immediate drainage and debridement for acute infection',
      procedure: [
        'Incision and drainage if fluctuant swelling',
        'Antibiotic therapy (Amoxicillin 500mg TID for 7-10 days)',
        'Analgesic management (Ibuprofen 600mg QID)',
        'Emergency access and drainage',
        'Intracanal medication (Calcium hydroxide)',
        'Schedule definitive RCT after resolution'
      ],
      contraindications: [
        'Severe systemic compromise',
        'Allergic to prescribed antibiotics'
      ],
      alternatives: ['Extraction if tooth unrestorable'],
      followUp: 'Re-evaluation in 2-3 days, definitive treatment within 1 week',
      evidenceLevel: 'A',
      references: [
        'AAE Guidelines for Emergency Endodontic Care',
        'Cochrane Review: Antibiotics in Endodontics'
      ]
    },
    evidenceLevel: 'A'
  },

  'endo-chronic-periodontitis': {
    id: 'endo-chronic-periodontitis',
    type: 'recommendation',
    specialty: 'endodontics',
    title: 'Chronic Apical Periodontitis',
    recommendation: {
      name: 'Non-surgical Root Canal Treatment',
      description: 'Conventional endodontic therapy for chronic infection',
      procedure: [
        'Local anesthesia administration',
        'Rubber dam isolation',
        'Access cavity preparation',
        'Canal debridement and irrigation',
        'Working length determination',
        'Biomechanical preparation',
        'Intracanal medication if needed',
        'Obturation with gutta-percha',
        'Coronal seal placement'
      ],
      contraindications: [
        'Unrestorable tooth',
        'Vertical root fracture',
        'Inaccessible canals'
      ],
      alternatives: ['Surgical endodontics', 'Extraction'],
      followUp: 'Clinical and radiographic evaluation at 6 and 12 months',
      evidenceLevel: 'A',
      references: [
        'AAE Treatment Guidelines',
        'European Society of Endodontology Guidelines'
      ]
    },
    evidenceLevel: 'A'
  },

  'endo-resorption-treatment': {
    id: 'endo-resorption-treatment',
    type: 'recommendation',
    specialty: 'endodontics',
    title: 'Internal Resorption Treatment',
    recommendation: {
      name: 'Resorption Management',
      description: 'Treatment of internal inflammatory resorption',
      procedure: [
        'Access cavity preparation',
        'Identification of resorptive defect',
        'Orthograde access to resorption site',
        'Removal of resorptive tissue',
        'Irrigation with sodium hypochlorite',
        'Placement of mineral trioxide aggregate (MTA)',
        'Coronal restoration'
      ],
      contraindications: [
        'External cervical resorption',
        'Advanced periodontal disease',
        'Unrestorable tooth structure'
      ],
      alternatives: ['Extraction', 'Surgical approach'],
      followUp: 'Radiographic evaluation at 6, 12, and 24 months',
      evidenceLevel: 'B',
      references: [
        'AAE Guidelines for Resorption',
        'Systematic Review: MTA in Resorption Treatment'
      ]
    },
    evidenceLevel: 'B'
  },

  'endo-monitor': {
    id: 'endo-monitor',
    type: 'recommendation',
    specialty: 'endodontics',
    title: 'Monitoring and Prevention',
    recommendation: {
      name: 'Clinical Monitoring',
      description: 'Regular monitoring of asymptomatic tooth',
      procedure: [
        'Clinical examination',
        'Radiographic evaluation',
        'Patient education on symptoms to monitor',
        'Preventive measures (oral hygiene instruction)',
        'Regular recall visits'
      ],
      contraindications: ['None'],
      alternatives: ['Prophylactic treatment if indicated'],
      followUp: 'Clinical and radiographic evaluation every 6-12 months',
      evidenceLevel: 'C',
      references: [
        'AAE Guidelines for Monitoring',
        'Clinical Practice Guidelines for Endodontics'
      ]
    },
    evidenceLevel: 'C'
  },

  // Periodontics Decision Tree
  'perio-initial': {
    id: 'perio-initial',
    type: 'question',
    specialty: 'periodontics',
    title: 'Periodontal Assessment',
    question: 'What is the primary clinical finding?',
    options: [
      {
        id: 'bleeding-on-probing',
        label: 'Bleeding on probing only',
        description: 'Gingivitis without attachment loss',
        nextNodeId: 'perio-gingivitis-treatment'
      },
      {
        id: 'pocket-depth-4-6mm',
        label: 'Probing depths 4-6mm with attachment loss',
        description: 'Moderate periodontitis',
        nextNodeId: 'perio-moderate-treatment'
      },
      {
        id: 'pocket-depth-over-6mm',
        label: 'Probing depths >6mm with significant attachment loss',
        description: 'Severe periodontitis',
        nextNodeId: 'perio-severe-treatment'
      }
    ]
  },

  'perio-gingivitis-treatment': {
    id: 'perio-gingivitis-treatment',
    type: 'recommendation',
    specialty: 'periodontics',
    title: 'Gingivitis Treatment',
    recommendation: {
      name: 'Non-surgical periodontal therapy',
      description: 'Conservative treatment for gingivitis',
      procedure: [
        'Comprehensive oral hygiene instruction',
        'Professional dental prophylaxis',
        'Removal of plaque retentive factors',
        'Antimicrobial rinse if indicated'
      ],
      followUp: 'Re-evaluation in 4-6 weeks',
      evidenceLevel: 'A',
      references: [
        'AAP Guidelines for Periodontal Therapy (2015)',
        'Cochrane Review: Professional mechanical plaque removal (2013)'
      ]
    },
    evidenceLevel: 'A'
  },

  'perio-moderate-treatment': {
    id: 'perio-moderate-treatment',
    type: 'recommendation',
    specialty: 'periodontics',
    title: 'Moderate Periodontitis Treatment',
    recommendation: {
      name: 'Scaling and Root Planing',
      description: 'Non-surgical periodontal therapy for moderate periodontitis',
      procedure: [
        'Comprehensive periodontal examination',
        'Local anesthesia as needed',
        'Scaling and root planing by quadrants',
        'Subgingival irrigation with chlorhexidine',
        'Oral hygiene instruction reinforcement',
        'Consideration of adjunctive antibiotics'
      ],
      contraindications: [
        'Acute necrotizing ulcerative gingivitis',
        'Severe medical conditions requiring prophylaxis'
      ],
      alternatives: ['Surgical periodontal therapy if non-surgical fails'],
      followUp: 'Re-evaluation at 6-8 weeks, maintenance every 3-4 months',
      evidenceLevel: 'A',
      references: [
        'AAP Treatment Guidelines for Periodontitis',
        'Cochrane Review: SRP Effectiveness (2017)'
      ]
    },
    evidenceLevel: 'A'
  },

  'perio-severe-treatment': {
    id: 'perio-severe-treatment',
    type: 'recommendation',
    specialty: 'periodontics',
    title: 'Severe Periodontitis Treatment',
    recommendation: {
      name: 'Advanced Periodontal Therapy',
      description: 'Comprehensive treatment for severe periodontitis',
      procedure: [
        'Full mouth periodontal charting',
        'Radiographic assessment',
        'Non-surgical periodontal therapy (SRP)',
        'Antibiotic therapy if indicated',
        'Surgical periodontal therapy (flap surgery)',
        'Regenerative procedures if appropriate',
        'Supportive periodontal therapy'
      ],
      contraindications: [
        'Uncontrolled systemic disease',
        'Poor patient compliance',
        'Advanced bone loss with hopeless prognosis'
      ],
      alternatives: ['Extraction of hopeless teeth', 'Palliative care'],
      followUp: 'Maintenance every 3 months, annual radiographic evaluation',
      evidenceLevel: 'A',
      references: [
        'AAP Guidelines for Severe Periodontitis',
        'European Federation of Periodontology Guidelines'
      ]
    },
    evidenceLevel: 'A'
  },

  // Oral Surgery Decision Tree
  'surgery-initial': {
    id: 'surgery-initial',
    type: 'question',
    specialty: 'oral-surgery',
    title: 'Surgical Assessment',
    question: 'What type of extraction is indicated?',
    options: [
      {
        id: 'simple-extraction',
        label: 'Simple extraction',
        description: 'Tooth visible and accessible',
        nextNodeId: 'surgery-simple-extraction'
      },
      {
        id: 'surgical-extraction',
        label: 'Surgical extraction',
        description: 'Impacted or difficult access',
        nextNodeId: 'surgery-complex-extraction'
      },
      {
        id: 'wisdom-tooth',
        label: 'Third molar evaluation',
        description: 'Wisdom tooth assessment',
        nextNodeId: 'surgery-wisdom-assessment'
      }
    ]
  },

  'surgery-simple-extraction': {
    id: 'surgery-simple-extraction',
    type: 'recommendation',
    specialty: 'oral-surgery',
    title: 'Simple Extraction Protocol',
    recommendation: {
      name: 'Simple tooth extraction',
      description: 'Routine extraction with minimal trauma',
      procedure: [
        'Pre-operative radiographic evaluation',
        'Local anesthesia administration',
        'Gentle elevation and luxation',
        'Controlled extraction with forceps',
        'Socket debridement and irrigation',
        'Hemostasis achievement',
        'Post-operative instructions'
      ],
      contraindications: [
        'Active infection without drainage',
        'Bleeding disorders',
        'Recent myocardial infarction',
        'Uncontrolled diabetes'
      ],
      followUp: 'Post-operative check in 7-10 days if complications arise',
      evidenceLevel: 'A',
      references: [
        'ADA Guidelines for Dental Extraction (2013)',
        'Oral Surgery Clinical Practice Guidelines'
      ]
    },
    evidenceLevel: 'A'
  },

  'surgery-complex-extraction': {
    id: 'surgery-complex-extraction',
    type: 'recommendation',
    specialty: 'oral-surgery',
    title: 'Surgical Extraction Protocol',
    recommendation: {
      name: 'Surgical tooth extraction',
      description: 'Complex extraction requiring surgical approach',
      procedure: [
        'Pre-operative assessment and radiographs',
        'Informed consent discussion',
        'Local anesthesia with possible sedation',
        'Mucoperiosteal flap elevation',
        'Bone removal with rotary instruments',
        'Tooth sectioning if necessary',
        'Socket debridement and irrigation',
        'Primary closure with sutures',
        'Post-operative medications and instructions'
      ],
      contraindications: [
        'Severe bleeding disorders',
        'Active bisphosphonate therapy with high risk',
        'Uncontrolled systemic disease'
      ],
      alternatives: ['Endodontic treatment if tooth is salvageable'],
      followUp: 'Suture removal in 7-10 days, follow-up as needed',
      evidenceLevel: 'A',
      references: [
        'AAOMS Guidelines for Dentoalveolar Surgery',
        'Evidence-based oral surgery protocols (2019)'
      ]
    },
    evidenceLevel: 'A'
  },

  'surgery-wisdom-assessment': {
    id: 'surgery-wisdom-assessment',
    type: 'question',
    specialty: 'oral-surgery',
    title: 'Third Molar Assessment',
    question: 'What is the indication for third molar removal?',
    options: [
      {
        id: 'pathology-present',
        label: 'Pathology present',
        description: 'Pericoronitis, caries, or pathology',
        nextNodeId: 'surgery-wisdom-removal'
      },
      {
        id: 'prophylactic-removal',
        label: 'Prophylactic removal',
        description: 'Preventive extraction',
        nextNodeId: 'surgery-prophylactic-wisdom'
      },
      {
        id: 'monitor-only',
        label: 'Monitor only',
        description: 'Asymptomatic with no pathology',
        nextNodeId: 'surgery-wisdom-monitor'
      }
    ]
  },

  'surgery-wisdom-removal': {
    id: 'surgery-wisdom-removal',
    type: 'recommendation',
    specialty: 'oral-surgery',
    title: 'Third Molar Removal',
    recommendation: {
      name: 'Third Molar Extraction',
      description: 'Surgical removal of impacted or pathological third molar',
      procedure: [
        'Pre-operative assessment and radiographs',
        'Informed consent and risk discussion',
        'Local anesthesia with possible sedation',
        'Surgical access and flap elevation',
        'Bone removal and tooth sectioning',
        'Tooth removal and socket debridement',
        'Primary closure with sutures',
        'Post-operative instructions and medications'
      ],
      contraindications: [
        'Active infection without drainage',
        'Uncontrolled medical conditions',
        'Recent bisphosphonate therapy'
      ],
      alternatives: ['Conservative management', 'Partial removal'],
      followUp: 'Post-operative evaluation at 1 week, suture removal at 7-10 days',
      evidenceLevel: 'A',
      references: [
        'AAOMS Guidelines for Third Molar Removal',
        'NICE Guidelines for Wisdom Teeth'
      ]
    },
    evidenceLevel: 'A'
  },

  'surgery-prophylactic-wisdom': {
    id: 'surgery-prophylactic-wisdom',
    type: 'recommendation',
    specialty: 'oral-surgery',
    title: 'Prophylactic Third Molar Removal',
    recommendation: {
      name: 'Preventive Third Molar Extraction',
      description: 'Removal to prevent future complications',
      procedure: [
        'Risk-benefit assessment',
        'Pre-operative imaging (panoramic radiograph)',
        'Surgical extraction as indicated',
        'Post-operative care and monitoring'
      ],
      contraindications: [
        'High surgical risk',
        'Patient preference against surgery',
        'Minimal risk of future pathology'
      ],
      alternatives: ['Regular monitoring', 'Conservative approach'],
      followUp: 'Routine dental care and monitoring',
      evidenceLevel: 'B',
      references: [
        'AAOMS Position Paper on Prophylactic Removal',
        'Cochrane Review: Third Molar Removal'
      ]
    },
    evidenceLevel: 'B'
  },

  'surgery-wisdom-monitor': {
    id: 'surgery-wisdom-monitor',
    type: 'recommendation',
    specialty: 'oral-surgery',
    title: 'Third Molar Monitoring',
    recommendation: {
      name: 'Clinical Monitoring',
      description: 'Regular monitoring of asymptomatic third molars',
      procedure: [
        'Clinical examination',
        'Radiographic evaluation as needed',
        'Patient education on symptoms to report',
        'Regular recall visits'
      ],
      contraindications: ['None'],
      alternatives: ['Prophylactic removal if risk increases'],
      followUp: 'Annual clinical and radiographic evaluation',
      evidenceLevel: 'C',
      references: [
        'AAOMS Guidelines for Third Molar Management',
        'Clinical Practice Guidelines'
      ]
    },
    evidenceLevel: 'C'
  }
};

// Helper function to get all nodes for a specialty
export const getSpecialtyNodes = (specialty: string): DecisionNode[] => {
  return Object.values(decisionNodes).filter(node => node.specialty === specialty);
};

// Helper function to get node by ID
export const getNodeById = (nodeId: string): DecisionNode | undefined => {
  return decisionNodes[nodeId];
};
