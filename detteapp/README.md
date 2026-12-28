# DetteApp

Suivi des impayés, des paiements et des relances clients. Les dettes restent dans cet appareil (navigateur ou application installée). Aucun compte ni serveur.

L’accueil reprend la démo : 142 000 FCFA encore dus, 190 000 FCFA encaissés, 4 clients à suivre dont 2 en retard. Vous pouvez tout remplacer par vos propres fiches.

## Lancer

```bash
cd detteapp
npm install
npm test
npm run dev
```

Le serveur de développement écoute sur [http://127.0.0.1:4732](http://127.0.0.1:4732).

## Télécharger

Le fichier Android se télécharge directement :

https://dettapp.apps.grok.bot/detteapp.apk

Ouvrez ce lien : le navigateur enregistre `DetteApp.apk`. Sur le téléphone, ouvrez le fichier pour l’installer (Android demande d’autoriser cette source). Ce fichier ne s’installe pas sur iPhone.

## Installer sur le téléphone

DetteApp est une application web installable (PWA). Une fois ouverte en HTTPS :

- **Android (Chrome)** : menu du navigateur, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ». Si le navigateur le propose, le bouton **Installer** de l’accueil lance la même chose.
- **iPhone (Safari)** : Partager, puis « Sur l’écran d’accueil ».

L’icône ouvre DetteApp sans la barre du navigateur. Le service worker garde l’interface hors ligne. Les dettes restent dans le stockage local de cet appareil : un autre téléphone a sa propre liste. L’export JSON sert à les emporter.

## Application Android ou iOS (Capacitor)

Le projet est prêt pour [Capacitor](https://capacitorjs.com/). La compilation d’un fichier installable se fait sur votre machine (Android Studio pour un APK, Xcode sur Mac pour l’iPhone).

```bash
cd detteapp
npm install
npm run build
npx cap add android
npx cap add ios
npm run cap:android
npm run cap:ios
```

`npm run cap:sync` reconstruit le site et le copie dans les projets natifs. L’identifiant d’application est `app.detteapp.suivi`.

## Utiliser

- **+** : nouveau client, motif, montant et date d’échéance.
- Une fiche : appel, historique réel des paiements, paiement partiel (25 %, 50 %, 100 %, espèces, mobile money, virement), modification, suppression.
- Le statut suit la date : **En cours** jusqu’à l’échéance incluse, **En retard** le lendemain s’il reste un solde, **Soldé** quand le reste tombe à zéro.
- **Relance** : tons amiable, ferme ou mise en demeure. Le texte est modifiable. **SMS** ouvre le composeur, **WhatsApp** ouvre la conversation avec le message.
- **Paramètres** : prénom, ville, nom de la structure, thème sombre, seuils J+7 et J+30, modèles de message (`{prenom}`, `{montant}`, `{motif}`, `{structure}`), export, import, exemple, réinitialisation.

C’est un carnet de suivi. Il n’envoie rien tout seul et ne remplace pas un conseil juridique.
