# Project memory

## Product intent & audience

- **BuzzParty** : plateforme de divertissement social multijoueur — appels vocaux de groupe, jeux de soirée, défis interactifs, soutien multi-langues et cadeaux virtuels.
- Public grand public cherchant du jeu social animé ; contenu adapté par « ambiance » : Amis/Drôle, Soirée/Piquant, Couple/Hot.
- Restriction d'âge : confirmation 18 ans requise à l'inscription (pseudo unique + mot de passe).
- Application complète jugée digne de production ; build et typecheck doivent passer avant livraison.

## Brand personality & voice

- Ton festif, complice, légèrement audacieux selon l'ambiance choisie ; copywriting en français côté utilisateur.
- Communication directe et honnête sur les limites (paiements simulés, audio simulé par état) — pas de fausse promesse de fonctionnalités.

## Visual design & UX direction

- Vite + React, JSX, Tailwind CSS, icônes lucide-react uniquement ; alias d'import `@/`.
- UX riche et personnalisée (pas de template générique) : compte à rebours visible en haut d'écran pendant les sessions payantes, badge d'ambiance sur l'accueil, places restantes affichées dans les salons.
- Composants clés : roue désignant le joueur, saisie réponse écrite ou audio, bouton « passer » payant, joker gratuit par partie, bouton partage de salon, salle d'attente.
- Support RTL complet (arabe) ; interface intégralement traduite (10 langues).

## Decisions, constraints & rationale

- 12 jeux, salons publics/privés (code 4 chiffres), 2 à 8 joueurs, pause conservant la place.
- Monétisation simulée : essai gratuit 8 min (unique), 1 $ pour 2 h, cadeaux 0,50 $/4 $ (90 % au destinataire), retraits dès 5 $, conversation privée 30 s à 2 $ — aucun prélèvement réel ; un vrai service audio temps réel devra être branché plus tard.
- Modération : avis étoilés, signalements, tableau de bord admin (bannir/débloquer utilisateurs, fermer salons, gérer avis, cadeaux, retraits, statistiques).
- Paramètres avec suppression de compte et déconnexion ; authentification et données sensibles (mots de passe, identifiants de retrait téléphone/e-mail) doivent rester en stockage sécurisé — jamais de secrets en dur.
- Boutons d'action (cadeau profil, favoris, solde) branchés sur de vraies fonctions locales plutôt que des stubs.

## Open questions & assumptions

- Choix du futur fournisseur audio temps réel (WebRTC ou service tiers) pour remplacer la simulation d'état.
- Intégration de paiement réelle à prévoir ; règles de conformité pour les retraits (vérification téléphone/e-mail) à préciser.
- Hypothèse : le contenu « Hot » reste dans le cadre légal 18+ sans modération de contenu supplémentaire définie.