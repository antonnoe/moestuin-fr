// Waterrestricties per departement uit VigiEau, de officiële dienst van het Franse ministerie (opvolger van Propluvia).
// Hoofdregel: wat niet zeker uit de bron blijkt, heet "onbekend" en nooit "geen restricties".

export const VIGIEAU_API = 'https://api.vigieau.gouv.fr/api/departements';

export type Niveau = 'geen' | 'vigilance' | 'alerte' | 'alerte_renforcee' | 'crise' | 'onbekend';

export interface Restriction {
  niveau: Niveau;
  detail: string;
}

// Omschrijving van de niveaus volgens service-public.gouv.fr (actualité A18382, 7 juli 2026).
// Tijden en uitzonderingen verschillen per arrêté en staan hier daarom bewust niet.
const DETAIL: Record<Niveau, string> = {
  geen: 'VigiEau meldt voor dit departement nu geen waterrestricties.',
  vigilance: 'Oproep om zuinig te zijn met water. Er geldt geen verbod.',
  alerte: 'Er gelden beperkingen, onder meer voor het besproeien van de tuin. Kijk op VigiEau wat in jouw gemeente mag.',
  alerte_renforcee:
    'Er gelden strengere beperkingen, onder meer voor het besproeien van de tuin. Kijk op VigiEau wat in jouw gemeente mag.',
  crise:
    'Strengste niveau: water is alleen voor noodzakelijk gebruik, zoals gezondheid en drinkwater. Kijk op VigiEau of je moestuin nog water mag hebben.',
  onbekend: 'De actuele stand is nu niet op te halen. Kijk op VigiEau voordat je gaat besproeien.',
};

const BEKEND: Niveau[] = ['vigilance', 'alerte', 'alerte_renforcee', 'crise'];

export const maakRestrictie = (niveau: Niveau): Restriction => ({ niveau, detail: DETAIL[niveau] });

export function leesNiveau(data: unknown, dept: string): Niveau {
  if (!Array.isArray(data)) return 'onbekend';
  const rij = data.find((r) => r && typeof r === 'object' && (r as { code?: unknown }).code === dept);
  if (!rij || !('niveauGraviteMax' in rij)) return 'onbekend';
  const n = (rij as { niveauGraviteMax: unknown }).niveauGraviteMax;
  if (n === null) return 'geen';
  return BEKEND.includes(n as Niveau) ? (n as Niveau) : 'onbekend';
}
