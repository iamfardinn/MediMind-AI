import { DOCTORS, SPECIALTIES, type Specialty } from './doctors'

/** Everything a specialty needs to have its own page, link and search listing. */
export interface SpecialtyInfo {
  slug: string
  name: Exclude<Specialty, 'All'>
  plural: string
  /** What people actually come in for, in their words */
  treats: string
}

export const SPECIALTY_INFO: SpecialtyInfo[] = [
  { slug: 'general-physician', name: 'General Physician', plural: 'General physicians', treats: 'fever, infections, check-ups and anything you are unsure about' },
  { slug: 'cardiologist', name: 'Cardiologist', plural: 'Cardiologists', treats: 'high blood pressure, palpitations and heart health' },
  { slug: 'dermatologist', name: 'Dermatologist', plural: 'Dermatologists', treats: 'acne, rashes, eczema and changing moles' },
  { slug: 'psychiatrist', name: 'Psychiatrist', plural: 'Psychiatrists', treats: 'anxiety, low mood, sleep and stress' },
  { slug: 'pediatrician', name: 'Pediatrician', plural: 'Pediatricians', treats: 'fevers, growth, feeding and childhood illness' },
  { slug: 'gynecologist', name: 'Gynecologist', plural: 'Gynecologists', treats: 'periods, pregnancy, contraception and menopause' },
  { slug: 'neurologist', name: 'Neurologist', plural: 'Neurologists', treats: 'migraine, numbness, dizziness and seizures' },
  { slug: 'orthopedic', name: 'Orthopedic', plural: 'Orthopedic doctors', treats: 'joint pain, back pain, sprains and fractures' },
  { slug: 'ent-specialist', name: 'ENT Specialist', plural: 'ENT specialists', treats: 'ear infections, sinus trouble and sore throats' },
  { slug: 'ophthalmologist', name: 'Ophthalmologist', plural: 'Ophthalmologists', treats: 'blurred vision, dry eyes and eye strain' },
]

export const isSpecialty = (s: string): s is Specialty => (SPECIALTIES as readonly string[]).includes(s)
export const bySlug = (slug?: string) => SPECIALTY_INFO.find(s => s.slug === slug)
export const doctorsIn = (name: string) => DOCTORS.filter(d => d.specialty === name)
export const lowestFee = (name: string) => Math.min(...doctorsIn(name).map(d => d.consultationFee))
