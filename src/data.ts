import type { DecisionTree, TreeNode } from './types';

export const decisionTree: DecisionTree = {
  root: {
    id: 'root',
    type: 'question',
    question: 'What field of dentistry is this case related to?',
    options: [
      { text: 'General Dentistry', nextId: 'general' },
      { text: 'Orthodontics', nextId: 'ortho' },
      { text: 'Endodontics', nextId: 'endo' },
      { text: 'Periodontics', nextId: 'period' },
      { text: 'Oral Surgery', nextId: 'surgery' },
      { text: 'Pediatric Dentistry', nextId: 'pediatric' },
      { text: 'Prosthodontics', nextId: 'prostho' },
    ],
  },
  general: {
    id: 'general',
    type: 'question',
    question: 'What is the primary concern in this general dentistry case?',
    options: [
      { text: 'Tooth decay/cavity', nextId: 'general_cavity' },
      { text: 'Gum inflammation', nextId: 'general_gum' },
      { text: 'Tooth sensitivity', nextId: 'general_sensitivity' },
      { text: 'Broken tooth', nextId: 'general_broken' },
    ],
  },
  general_cavity: {
    id: 'general_cavity',
    type: 'outcome',
    outcome: {
      title: 'Cavity Treatment',
      description: 'Evidence-based treatment for dental caries',
      treatments: [
        'Remove decayed tissue',
        'Place dental filling (composite resin preferred for aesthetics)',
        'Consider fluoride treatment for prevention',
      ],
      references: ['ADA guidelines on restorative dentistry'],
    },
  },
  general_gum: {
    id: 'general_gum',
    type: 'outcome',
    outcome: {
      title: 'Gingivitis Management',
      description: 'Treatment for early gum disease',
      treatments: [
        'Professional dental cleaning',
        'Oral hygiene instruction',
        'Antimicrobial mouthwash if needed',
        'Regular follow-up appointments',
      ],
      references: ['AAP guidelines on periodontal health'],
    },
  },
  general_sensitivity: {
    id: 'general_sensitivity',
    type: 'outcome',
    outcome: {
      title: 'Tooth Sensitivity Treatment',
      description: 'Managing dentin hypersensitivity',
      treatments: [
        'Use desensitizing toothpaste',
        'Apply fluoride varnish',
        'Check for exposed dentin or recession',
        'Consider bonding if necessary',
      ],
      references: ['Evidence-based dentistry reviews'],
    },
  },
  general_broken: {
    id: 'general_broken',
    type: 'outcome',
    outcome: {
      title: 'Broken Tooth Repair',
      description: 'Restorative treatment for fractured teeth',
      treatments: [
        'Assess extent of fracture',
        'Bonding for minor fractures',
        'Crown for extensive damage',
        'Root canal if pulp is involved',
      ],
      references: ['ADA restorative guidelines'],
    },
  },
  ortho: {
    id: 'ortho',
    type: 'question',
    question: 'What orthodontic issue needs to be addressed?',
    options: [
      { text: 'Crowded teeth', nextId: 'ortho_crowded' },
      { text: 'Gaps between teeth', nextId: 'ortho_gaps' },
      { text: 'Overbite/underbite', nextId: 'ortho_bite' },
      { text: 'Misaligned jaw', nextId: 'ortho_jaw' },
    ],
  },
  ortho_crowded: {
    id: 'ortho_crowded',
    type: 'outcome',
    outcome: {
      title: 'Treatment for Crowded Teeth',
      description: 'Orthodontic correction of dental crowding',
      treatments: [
        'Traditional braces',
        'Clear aligners (Invisalign)',
        'Extraction if severe crowding',
        'Retention phase after treatment',
      ],
      references: ['AAO treatment guidelines'],
    },
  },
  ortho_gaps: {
    id: 'ortho_gaps',
    type: 'outcome',
    outcome: {
      title: 'Closing Dental Gaps',
      description: 'Treatment for diastema or spacing issues',
      treatments: [
        'Orthodontic closure with braces',
        'Composite bonding for small gaps',
        'Consider underlying causes (habits, missing teeth)',
      ],
      references: ['Orthodontic literature on spacing'],
    },
  },
  ortho_bite: {
    id: 'ortho_bite',
    type: 'outcome',
    outcome: {
      title: 'Bite Correction',
      description: 'Treatment for malocclusion',
      treatments: [
        'Braces or aligners',
        'Orthognathic surgery if skeletal',
        'Functional appliances for growing patients',
      ],
      references: ['AAO malocclusion guidelines'],
    },
  },
  ortho_jaw: {
    id: 'ortho_jaw',
    type: 'outcome',
    outcome: {
      title: 'Jaw Alignment Treatment',
      description: 'Orthodontic and surgical correction of jaw discrepancies',
      treatments: [
        'Combined orthodontic-surgical approach',
        'Pre-surgical orthodontics',
        'Post-surgical refinement',
        'Long-term stability monitoring',
      ],
      references: ['Orthognathic surgery protocols'],
    },
  },
  endo: {
    id: 'endo',
    type: 'question',
    question: 'What endodontic condition is present?',
    options: [
      { text: 'Infected tooth', nextId: 'endo_infection' },
      { text: 'Traumatized tooth', nextId: 'endo_trauma' },
      { text: 'Retreatment needed', nextId: 'endo_retreatment' },
    ],
  },
  endo_infection: {
    id: 'endo_infection',
    type: 'outcome',
    outcome: {
      title: 'Root Canal Treatment',
      description: 'Endodontic therapy for infected pulp',
      treatments: [
        'Local anesthesia',
        'Access cavity preparation',
        'Clean and shape root canals',
        'Obturate with gutta-percha',
        'Coronal restoration',
      ],
      references: ['AAE treatment standards'],
    },
  },
  endo_trauma: {
    id: 'endo_trauma',
    type: 'outcome',
    outcome: {
      title: 'Traumatic Dental Injury',
      description: 'Management of dental trauma',
      treatments: [
        'Assess pulp vitality',
        'Splint if luxation',
        'Monitor for pulp necrosis',
        'Endodontic treatment if needed',
      ],
      references: ['ITDI guidelines'],
    },
  },
  endo_retreatment: {
    id: 'endo_retreatment',
    type: 'outcome',
    outcome: {
      title: 'Endodontic Retreatment',
      description: 'Non-surgical retreatment of failed root canals',
      treatments: [
        'Remove previous filling',
        'Re-clean and reshape canals',
        'Use advanced irrigation techniques',
        'Three-dimensional obturation',
      ],
      references: ['AAE retreatment guidelines'],
    },
  },
  period: {
    id: 'period',
    type: 'question',
    question: 'What stage of periodontal disease?',
    options: [
      { text: 'Gingivitis', nextId: 'period_gingivitis' },
      { text: 'Mild periodontitis', nextId: 'period_mild' },
      { text: 'Moderate periodontitis', nextId: 'period_moderate' },
      { text: 'Severe periodontitis', nextId: 'period_severe' },
    ],
  },
  period_gingivitis: {
    id: 'period_gingivitis',
    type: 'outcome',
    outcome: {
      title: 'Gingivitis Treatment',
      description: 'Reversible gum inflammation treatment',
      treatments: [
        'Scaling and root planing',
        'Oral hygiene instruction',
        'Antimicrobial therapy if needed',
        'Regular maintenance visits',
      ],
      references: ['AAP classification and treatment'],
    },
  },
  period_mild: {
    id: 'period_mild',
    type: 'outcome',
    outcome: {
      title: 'Mild Periodontitis Management',
      description: 'Treatment for early bone loss',
      treatments: [
        'Non-surgical periodontal therapy',
        'Antibiotic therapy',
        'Supportive periodontal care',
        'Monitor disease progression',
      ],
      references: ['AAP treatment guidelines'],
    },
  },
  period_moderate: {
    id: 'period_moderate',
    type: 'outcome',
    outcome: {
      title: 'Moderate Periodontitis Treatment',
      description: 'Advanced non-surgical and surgical therapy',
      treatments: [
        'Scaling and root planing',
        'Periodontal surgery if needed',
        'Regenerative procedures',
        'Antibiotic therapy',
      ],
      references: ['AAP staging and grading'],
    },
  },
  period_severe: {
    id: 'period_severe',
    type: 'outcome',
    outcome: {
      title: 'Severe Periodontitis Management',
      description: 'Comprehensive treatment for advanced disease',
      treatments: [
        'Surgical intervention',
        'Antibiotic therapy',
        'Supportive care',
        'Prognosis assessment',
        'Possible extraction of hopeless teeth',
      ],
      references: ['AAP severe periodontitis guidelines'],
    },
  },
  surgery: {
    id: 'surgery',
    type: 'question',
    question: 'What oral surgery procedure is needed?',
    options: [
      { text: 'Tooth extraction', nextId: 'surgery_extraction' },
      { text: 'Dental implant', nextId: 'surgery_implant' },
      { text: 'Wisdom tooth removal', nextId: 'surgery_wisdom' },
      { text: 'Biopsy', nextId: 'surgery_biopsy' },
    ],
  },
  surgery_extraction: {
    id: 'surgery_extraction',
    type: 'outcome',
    outcome: {
      title: 'Tooth Extraction',
      description: 'Surgical removal of tooth',
      treatments: [
        'Local anesthesia',
        'Surgical extraction technique',
        'Post-operative care instructions',
        'Pain management',
        'Socket preservation if implant planned',
      ],
      references: ['Oral surgery extraction protocols'],
    },
  },
  surgery_implant: {
    id: 'surgery_implant',
    type: 'outcome',
    outcome: {
      title: 'Dental Implant Placement',
      description: 'Surgical placement of dental implant',
      treatments: [
        'Pre-operative assessment',
        'Implant surgery',
        'Healing period (osseointegration)',
        'Abutment and crown placement',
        'Maintenance and follow-up',
      ],
      references: ['ITI treatment guidelines'],
    },
  },
  surgery_wisdom: {
    id: 'surgery_wisdom',
    type: 'outcome',
    outcome: {
      title: 'Wisdom Tooth Extraction',
      description: 'Surgical removal of impacted wisdom teeth',
      treatments: [
        'Pre-operative imaging',
        'Surgical extraction',
        'Post-operative care',
        'Antibiotic prophylaxis if needed',
        'Monitor for complications',
      ],
      references: ['AAOMS wisdom tooth guidelines'],
    },
  },
  surgery_biopsy: {
    id: 'surgery_biopsy',
    type: 'outcome',
    outcome: {
      title: 'Oral Biopsy',
      description: 'Surgical biopsy for suspicious lesions',
      treatments: [
        'Clinical examination',
        'Incisional or excisional biopsy',
        'Histopathologic examination',
        'Follow-up based on results',
      ],
      references: ['Oral pathology biopsy protocols'],
    },
  },
  pediatric: {
    id: 'pediatric',
    type: 'question',
    question: 'What pediatric dental issue?',
    options: [
      { text: 'Early childhood caries', nextId: 'pediatric_ecc' },
      { text: 'Thumb sucking habit', nextId: 'pediatric_thumb' },
      { text: 'Traumatic injury', nextId: 'pediatric_trauma' },
      { text: 'Orthodontic evaluation', nextId: 'pediatric_ortho' },
    ],
  },
  pediatric_ecc: {
    id: 'pediatric_ecc',
    type: 'outcome',
    outcome: {
      title: 'Early Childhood Caries Treatment',
      description: 'Management of severe decay in young children',
      treatments: [
        'Dietary counseling',
        'Fluoride application',
        'Restorative treatment under sedation if needed',
        'Preventive sealants',
        'Parental education',
      ],
      references: ['AAPD ECC guidelines'],
    },
  },
  pediatric_thumb: {
    id: 'pediatric_thumb',
    type: 'outcome',
    outcome: {
      title: 'Thumb Sucking Intervention',
      description: 'Management of prolonged thumb sucking',
      treatments: [
        'Behavioral modification',
        'Thumb guard appliance',
        'Orthodontic evaluation',
        'Monitor dental effects',
      ],
      references: ['AAPD habit guidelines'],
    },
  },
  pediatric_trauma: {
    id: 'pediatric_trauma',
    type: 'outcome',
    outcome: {
      title: 'Pediatric Dental Trauma',
      description: 'Treatment of dental injuries in children',
      treatments: [
        'Immediate assessment',
        'Splinting if needed',
        'Pulp therapy for immature teeth',
        'Monitor tooth development',
        'Long-term follow-up',
      ],
      references: ['AAPD trauma guidelines'],
    },
  },
  pediatric_ortho: {
    id: 'pediatric_ortho',
    type: 'outcome',
    outcome: {
      title: 'Pediatric Orthodontic Evaluation',
      description: 'Early assessment of orthodontic needs',
      treatments: [
        'Growth and development monitoring',
        'Interceptive orthodontics if needed',
        'Space maintenance',
        'Referral to orthodontist',
      ],
      references: ['AAPD orthodontic guidelines'],
    },
  },
  prostho: {
    id: 'prostho',
    type: 'question',
    question: 'What prosthetic treatment is needed?',
    options: [
      { text: 'Single crown', nextId: 'prostho_crown' },
      { text: 'Dental bridge', nextId: 'prostho_bridge' },
      { text: 'Complete denture', nextId: 'prostho_denture' },
      { text: 'Partial denture', nextId: 'prostho_partial' },
    ],
  },
  prostho_crown: {
    id: 'prostho_crown',
    type: 'outcome',
    outcome: {
      title: 'Single Crown Restoration',
      description: 'Fixed prosthetic restoration',
      treatments: [
        'Tooth preparation',
        'Impression taking',
        'Temporary crown placement',
        'Final crown cementation',
        'Occlusal adjustment',
      ],
      references: ['ADA crown guidelines'],
    },
  },
  prostho_bridge: {
    id: 'prostho_bridge',
    type: 'outcome',
    outcome: {
      title: 'Fixed Dental Bridge',
      description: 'Bridge to replace missing teeth',
      treatments: [
        'Abutment tooth preparation',
        'Impressions',
        'Bridge fabrication',
        'Cementation',
        'Maintenance instructions',
      ],
      references: ['Fixed prosthodontics protocols'],
    },
  },
  prostho_denture: {
    id: 'prostho_denture',
    type: 'outcome',
    outcome: {
      title: 'Complete Denture',
      description: 'Full mouth rehabilitation',
      treatments: [
        'Impressions and jaw relation records',
        'Try-in appointments',
        'Denture insertion',
        'Adjustments and reline',
        'Patient education',
      ],
      references: ['Complete denture textbooks'],
    },
  },
  prostho_partial: {
    id: 'prostho_partial',
    type: 'outcome',
    outcome: {
      title: 'Removable Partial Denture',
      description: 'Partial denture for missing teeth',
      treatments: [
        'Design and planning',
        'Impressions',
        'Framework try-in',
        'Final denture delivery',
        'Instructions for care',
      ],
      references: ['Removable prosthodontics guidelines'],
    },
  },
};

// Function to convert flat structure to hierarchical tree for D3
export function buildTree(rootId: string = 'root'): TreeNode {
  const visited = new Set<string>();

  function buildNode(id: string): TreeNode {
    if (visited.has(id)) {
      return { id, name: 'Circular reference', type: 'question' };
    }
    visited.add(id);

    const node = decisionTree[id];
    if (!node) {
      return { id, name: 'Node not found', type: 'question' };
    }

    const treeNode: TreeNode = {
      id: node.id,
      name: node.type === 'question' ? (node.question || 'Question') : (node.outcome?.title || 'Outcome'),
      type: node.type,
      question: node.question,
      outcome: node.outcome,
    };

    if (node.type === 'question' && node.options) {
      treeNode.children = node.options.map(option => buildNode(option.nextId));
    }

    return treeNode;
  }

  return buildNode(rootId);
}