// api/generate.js
// Le cœur du premium : reçoit le cours brut, vérifie l'abonnement,
// appelle l'API Anthropic et renvoie la fiche dans la syntaxe FichesBac.
// La clé API ne quitte JAMAIS le serveur.

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const LIMITE_PAR_JOUR = 20;       // anti-abus : 20 fiches/jour par abonné
const TAILLE_MAX_COURS = 30000;   // ~30k caractères max en entrée

const PROMPT_SYSTEME = `Tu es un rédacteur de fiches de révision pour lycéens français (Terminale).
On te donne un cours brut. Tu produis une fiche de révision concise et structurée.

RÈGLES DE FORMAT (strictes, aucune exception) :
- Réponds UNIQUEMENT avec la fiche, sans introduction ni conclusion.
- Utilise exactement cette syntaxe :
  # Titre de la fiche (une seule fois, en premier)
  ## Titre de partie
  - point de liste
  > Terme : définition (pour chaque notion clé)
  ! point essentiel à retenir (regroupés à la fin)
  ==texte== pour surligner les mots-clés importants
- Pas de markdown standard (pas de **, pas de tableaux).

RÈGLES DE CONTENU :
- Va à l'essentiel : la fiche doit être 3 à 5 fois plus courte que le cours.
- Garde les dates, chiffres, noms propres et vocabulaire attendus au Bac.
- Termine toujours par 2 à 4 lignes "!" (l'essentiel à retenir par cœur).
- Si le texte fourni n'est pas un cours, réponds exactement : ERREUR_PAS_UN_COURS`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  try {
    // 1. Authentification
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Non connecté' });

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Session invalide' });

    // 2. Vérification de l'abonnement
    const { data: sub } = await supabase
      .from('subscriptions')
      .select('status, current_period_end')
      .eq('user_id', user.id)
      .single();

    const actif =
      sub &&
      sub.status === 'active' &&
      new Date(sub.current_period_end) > new Date();

    if (!actif) {
      return res.status(403).json({ error: 'Abonnement requis', code: 'NO_SUB' });
    }

    // 3. Quota journalier
    const aujourdhui = new Date().toISOString().slice(0, 10);
    const { data: usage } = await supabase
      .from('usage')
      .select('count')
      .eq('user_id', user.id)
      .eq('day', aujourdhui)
      .single();

    if (usage && usage.count >= LIMITE_PAR_JOUR) {
      return res.status(429).json({
        error: `Limite de ${LIMITE_PAR_JOUR} fiches par jour atteinte. Reviens demain !`,
        code: 'QUOTA'
      });
    }

    // 4. Validation de l'entrée
    const cours = (req.body && req.body.cours || '').trim();
    if (cours.length < 100) {
      return res.status(400).json({ error: 'Cours trop court (100 caractères minimum).' });
    }
    if (cours.length > TAILLE_MAX_COURS) {
      return res.status(400).json({ error: 'Cours trop long (30 000 caractères maximum). Découpe-le en parties.' });
    }

    // 5. Appel à l'API Anthropic
    const reponse = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001', // rapide et économique (~1 centime/fiche)
        max_tokens: 2500,
        system: PROMPT_SYSTEME,
        messages: [{ role: 'user', content: cours }]
      })
    });

    if (!reponse.ok) {
      console.error('Anthropic API:', reponse.status, await reponse.text());
      return res.status(502).json({ error: 'Le générateur est momentanément indisponible.' });
    }

    const data = await reponse.json();
    const fiche = (data.content || [])
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim();

    if (fiche.includes('ERREUR_PAS_UN_COURS')) {
      return res.status(400).json({ error: "Le texte fourni ne ressemble pas à un cours. Colle le contenu d'un chapitre." });
    }

    // 6. Incrémenter le quota
    await supabase.from('usage').upsert(
      { user_id: user.id, day: aujourdhui, count: (usage ? usage.count : 0) + 1 },
      { onConflict: 'user_id,day' }
    );

    return res.status(200).json({
      fiche,
      restantes: LIMITE_PAR_JOUR - (usage ? usage.count : 0) - 1
    });
  } catch (err) {
    console.error('generate:', err);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
}
