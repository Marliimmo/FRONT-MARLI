# Partages programmés

Chaque fichier `AAAA-MM.json` liste les publications d'un mois : date, page partagée, visuel (`public/social/visuels/`) et un texte par réseau.

La tâche programmée « Partages vendeurs Marli » publie chaque date à 12 h 07 :
Google Business (par Windsor) et Instagram et LinkedIn (par les flux `public/social/*.xml` lus par Make).
Les textes Facebook et WhatsApp sont dans l'agenda Marli, à coller à la main.

Pour modifier un texte avant sa date, modifiez-le ici (gardez le format JSON).
