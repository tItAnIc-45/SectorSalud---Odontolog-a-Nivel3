import { Sparkles, ShieldCheck, Smile, Gem, HeartPulse, Stethoscope, Star, Crown, Syringe, Baby, Activity, BadgeCheck } from "lucide-react";

export const ICONS = { Sparkles, ShieldCheck, Smile, Gem, HeartPulse, Stethoscope, Star, Crown, Syringe, Baby, Activity, BadgeCheck };
export const iconFor = (name) => ICONS[name] || Sparkles;
