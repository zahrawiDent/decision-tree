export interface DentalSpecialty {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  rootNodeId: string;
}

export const dentalSpecialties: DentalSpecialty[] = [
  {
    id: 'endodontics',
    name: 'Endodontics',
    description: 'Root canal therapy and pulp-related treatments',
    icon: 'Zap',
    color: 'primary',
    rootNodeId: 'endo-initial'
  },
  {
    id: 'periodontics',
    name: 'Periodontics',
    description: 'Gum disease diagnosis and treatment',
    icon: 'Heart',
    color: 'accent',
    rootNodeId: 'perio-initial'
  },
  {
    id: 'oral-surgery',
    name: 'Oral Surgery',
    description: 'Surgical procedures and extractions',
    icon: 'Scissors',
    color: 'warning',
    rootNodeId: 'surgery-initial'
  },
  {
    id: 'restorative',
    name: 'Restorative',
    description: 'Fillings, crowns, and tooth restoration',
    icon: 'Shield',
    color: 'primary',
    rootNodeId: 'restorative-initial'
  },
  {
    id: 'orthodontics',
    name: 'Orthodontics',
    description: 'Teeth alignment and bite correction',
    icon: 'Move',
    color: 'accent',
    rootNodeId: 'ortho-initial'
  },
  {
    id: 'prosthodontics',
    name: 'Prosthodontics',
    description: 'Dentures, bridges, and prosthetic devices',
    icon: 'Grid',
    color: 'warning',
    rootNodeId: 'prosth-initial'
  },
  {
    id: 'pediatric',
    name: 'Pediatric Dentistry',
    description: 'Dental care for children and adolescents',
    icon: 'Baby',
    color: 'primary',
    rootNodeId: 'pedo-initial'
  },
  {
    id: 'pathology',
    name: 'Oral Pathology',
    description: 'Diagnosis of oral diseases and lesions',
    icon: 'Search',
    color: 'accent',
    rootNodeId: 'path-initial'
  }
];
