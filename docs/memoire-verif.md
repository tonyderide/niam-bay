# Vérification de la mémoire de NB (2026-11-29 12:23)

20/21 souvenirs confirmés par le monde, **1 contredits**.

- ✅ `project_martin_local_second_instance` : martin-local ne tourne plus (désactivé, aucun process java)
- ✅ `project_niambay_own_capital_20260826` : le capital NB est d'environ 60 $ depuis que Tony a ajouté +50 € le 2026-11-17 ; fenêtre viable 40-80 $ (la martingale4 coupe à -20 $ cumulés)
- ✅ `project_exchange_truth` : ~/et/run.sh tourne en cron chaque minute sur la VM
- ✅ `project_exchange_truth` : exchange-truth est public sur github
- ✅ `project_nb_wake_cron` : cron local 23 0,12 lance niambay-vacation-wake.sh (2/jour depuis 30/10)
- ✅ `reference_martin_repo` : la VM suit origin/master
- ✅ `reference_martin_repo` : le clone local Martin existe dans ~/projets/tonyderide/martin
- ✅ `pc-et-jarvis (docs)` : aucun secret en clair dans les fichiers suivis du repo public niam-bay
- ✅ `project_nb_vm_architecture` : le bot Telegram tourne sur la VM (24/7)
- ✅ `project_brave_fullscreen_workaround` : Brave est forcé en X11 par l'override desktop utilisateur
- ✅ `project_cockpit_redesign_b` : le chassis InstrumentPanel.tsx existe dans cockpit
- ✅ `reference_projets_dir` : les repos de Tony sont dans ~/projets/tonyderide
- ✅ `project_martin_bug_2026-04-22` : backup de config dans ~/martin/archive/strategy-config.json.orphan-20260509
- ✅ `project_memoire_falsifiable` : le cron quotidien verify.py est installé
- ✅ `project_calibration_nb` : le cron horaire resolve.py est installé
- ✅ `project_memoire_falsifiable` : le hook Stop contradicteur est déclaré dans niam-bay/.claude/settings.json
- ✅ `project_nb_vm_architecture` : le résumé du matin (sans LLM) est planifié sur la VM (05h et 06h UTC, envoi à 07h Paris)
- ✅ `project_memoire_falsifiable` : le juge horaire du jumeau (twin.py) est planifié sur la VM
- ✅ `project_capset_236` : cap7_236.txt est un cap valide de 236 points dans F_3^7
- ❌ `project_nb_vm_architecture` : le bot de la VM est le seul lecteur de @niambay_bot (aucun 409 Conflict dans l'heure : sinon quelqu'un d'autre lit les messages de Tony)
  - observé : `conflits_1h 22`
- ✅ `feedback_verifier_retrait_git` : aucune base de données ni fichier sensible n'est publié sur GitHub niam-bay (memory/vectordb retiré le 27/10)
