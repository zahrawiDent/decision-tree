import type { IconTypes } from "solid-icons";
import { FiZap, FiScissors, FiMove, FiGrid, FiSearch } from 'solid-icons/fi'
import { FaRegularHeart, FaSolidShield, FaSolidBaby } from 'solid-icons/fa'
import { dentalSpecialties } from "../data/dentalSepcialities";
import { Card, CardContent, CardHeader, CardTitle } from "../components/Card";
import { Button } from "../components/Button";
import { Link } from "@tanstack/solid-router";

const iconMap: Record<string, IconTypes> = {
  Zap: FiZap,
  Heart: FaRegularHeart,
  Scissors: FiScissors,
  Shield: FaSolidShield,
  Move: FiMove,
  Grid: FiGrid,
  Baby: FaSolidBaby,
  Search: FiSearch
};


export const SpecialtyCard = (props: { specialtyId: string }) => {
  const specialty = dentalSpecialties.find(specialty => specialty.id === props.specialtyId)
  const IconComponent = iconMap[specialty!.icon];

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'primary':
        return 'bg-primary/5 border-primary/20 hover:bg-primary/10 text-primary';
      case 'accent':
        return 'bg-accent/5 border-accent/20 hover:bg-accent/10 text-accent';
      case 'warning':
        return 'bg-warning/5 border-warning/20 hover:bg-warning/10 text-warning';
      default:
        return 'bg-primary/5 border-primary/20 hover:bg-primary/10 text-primary';
    }
  };

  return (
    <Link to={props.specialtyId}>
      <Card class={`group cursor-pointer transition-all duration-300 shadow-card hover:shadow-elevated ${getColorClasses(specialty!.color)}`}>
        <CardHeader class="pb-4">
          <div class="flex items-center gap-3">
            <div class={`p-3 rounded-xl ${specialty!.color === 'primary' ? 'bg-primary/10' : specialty!.color === 'accent' ? 'bg-accent/10' : 'bg-warning/10'}`}>
              <IconComponent class="h-6 w-6" />
            </div>
            <div>
              <CardTitle class="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                {specialty!.name}

              </CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent class="pt-0">
          <div class="text-sm text-muted-foreground mb-4 leading-relaxed">
            {specialty!.description}
          </div>
          <Button
            class="w-full bg-gradient-primary hover:opacity-90 transition-all duration-200"
            size="sm"
          >
            Start Assessment
          </Button>
        </CardContent>
      </Card>
    </Link>
  );
};
