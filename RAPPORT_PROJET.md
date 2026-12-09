# Rapport de projet — Plateforme E-Learning

**Projet :** plateforme d’apprentissage en ligne (catalogue, inscription, cours vidéo, quiz, panier, administration)  
**Architecture :** monorepo `backend` (Laravel) + `frontend` (React)  
**Dépôt :** [https://github.com/WakDev2024/e-learning-platform](https://github.com/WakDev2024/e-learning-platform)  
**Période observée dans Git :** 4 au 7 décembre 2026 (19 commits sur `main`)  
**Auteur enregistré dans Git :** Hassan Wakrimi  

Ce rapport décrit l’application telle qu’elle existe dans le code source. Les diagrammes UML sont une modélisation de ce code, et non des fichiers UML livrés séparément dans le dépôt.

---

## 1. Contexte et objectifs du projet

Le projet consiste à réaliser une plateforme d’e-learning full stack. Un visiteur parcourt un catalogue de cours. Un compte authentifié accède ensuite à un espace selon son rôle : étudiant, enseignant ou administrateur.

Les objectifs fonctionnels retenus dans l’implémentation sont les suivants :

- permettre l’inscription et la connexion sécurisées ;
- publier un catalogue filtrable (recherche et catégorie) ;
- laisser un enseignant créer et modifier ses cours, ses leçons et ses quiz ;
- laisser un étudiant s’inscrire à un cours, le suivre en vidéo et mesurer sa progression ;
- corriger automatiquement un quiz à choix unique ;
- proposer un panier, des codes promo et un paiement simulé ;
- donner à l’administrateur la gestion des utilisateurs, des cours, des catégories et des coupons.

L’objectif technique est de séparer clairement l’interface et les données : React consomme une API REST Laravel. L’autorisation est appliquée côté serveur, même si l’interface masque déjà les pages interdites.

Comptes de démonstration créés par le seeder (mot de passe `password`) :

| Rôle | E-mail |
| --- | --- |
| Administrateur | `admin@elearning.test` |
| Enseignants | `teacher1@elearning.test`, `teacher2@elearning.test` |
| Étudiants | `student1@elearning.test`, `student2@elearning.test`, `student3@elearning.test` |

Coupons de démonstration : `WELCOME20` (20 %) et `STUDENT50` (50 %).

---

## 2. Analyse des besoins

### 2.1 Acteurs

| Acteur | Besoin principal |
| --- | --- |
| Visiteur | Consulter le catalogue et le détail d’un cours, créer un compte, se connecter |
| Étudiant | Gérer un panier, payer (simulation), suivre ses cours, avancer dans les leçons, passer un quiz |
| Enseignant | Créer et modifier ses propres cours, ordonner les leçons (URL vidéo), composer un quiz |
| Administrateur | Créer, modifier et supprimer des utilisateurs (y compris le rôle admin), supprimer un cours, gérer catégories et coupons |

### 2.2 Besoins fonctionnels couverts

1. **Authentification.** Inscription (`name`, `email`, mot de passe confirmé, rôle `student` ou `teacher`), connexion, déconnexion, profil courant (`GET /api/me`).
2. **Catalogue public.** Liste des cours avec recherche textuelle, filtre par catégorie ou par enseignant, fiche cours.
3. **Contenu pédagogique.** Leçons ordonnées par `position`, lecteur vidéo (fichier direct ou YouTube), quiz liés au cours.
4. **Inscription au cours.** Inscription directe ou passage par le panier. Un étudiant ne peut pas s’inscrire deux fois au même cours (contrainte d’unicité `student_id` + `course_id`).
5. **Progression.** Pourcentage compris entre 0 et 100, modifiable uniquement par l’étudiant propriétaire de l’inscription.
6. **Évaluation.** Questions à options JSON, indice de la bonne réponse, correction automatique, seuil de réussite à 50 %.
7. **Commerce.** Panier, validation de coupon (actif et non expiré), checkout qui crée les inscriptions et un paiement simulé pour les cours payants. Les cours gratuits ne créent pas de paiement.
8. **Administration.** CRUD utilisateurs, suppression de cours, CRUD catégories et coupons.

### 2.3 Règles métier importantes

- L’inscription publique refuse le rôle `admin`. Seul un administrateur peut créer un compte administrateur.
- Un enseignant ne modifie que ses cours. Un administrateur peut aussi les modifier ou les supprimer.
- Seul l’enseignant propriétaire gère les leçons et les quiz (`CoursePolicy::manageContent`).
- Le contenu (leçons, quiz) n’est visible que pour l’étudiant inscrit, l’enseignant du cours ou un administrateur (`CoursePolicy::accessContent`).
- L’indice de la bonne réponse n’est renvoyé qu’à l’enseignant du cours ou à l’administrateur (`QuestionResource`). L’étudiant reçoit les options, puis le détail de correction seulement après soumission.
- Le paiement n’appelle pas de prestataire réel : `Payment::process()` passe le statut de `pending` à `completed`.

### 2.4 Besoins non fonctionnels observés

- API JSON, codes HTTP explicites (201, 401, 403, 409, 422).
- Validation des entrées par des Form Requests Laravel.
- Mots de passe hashés (cast `hashed` du modèle `User`).
- Jetons d’API Laravel Sanctum.
- CORS limité à l’origine du frontend (`FRONTEND_URL`, par défaut `http://localhost:5173`).
- Jeux de données reproductibles (seeder) et tests automatisés côté API.

---

## 3. Répartition du travail entre les deux membres

L’historique Git (`git shortlog`) n’enregistre **qu’un seul auteur**, Hassan Wakrimi, pour les 19 commits. Le dépôt ne contient donc pas la trace nominative d’un second membre. La répartition ci-dessous est une **répartition logique par lot**, alignée sur l’architecture du monorepo. Elle doit être ajustée avec les vrais prénoms et la contribution réelle du binôme avant le rendu académique.

| Lot | Périmètre dans le dépôt | Livrables |
| --- | --- | --- |
| **Membre backend** | `backend/` | Migrations MySQL, modèles Eloquent, politiques, middleware de rôle, contrôleurs API, resources JSON, Form Requests, seeder, tests PHPUnit |
| **Membre frontend** | `frontend/` | Application Vite/React, routage par rôle, contexte d’authentification, client Axios, pages étudiant / enseignant / admin, feuilles de style |

Découpage chronologique visible dans les messages de commit (utile pour un planning de binôme, même si un seul compte Git a poussé le code) :

| Phase | Dates | Contenu |
| --- | --- | --- |
| 1 — Socle API | 4 décembre 2026 | Projet Laravel, MySQL, migrations, modèles, Sanctum, middleware `role`, seeder, README |
| 2 — Métier et tests | 4–5 décembre 2026 | Cours, leçons, quiz, inscriptions, administration, resources, `CoursePolicy`, tests Feature |
| 3 — Interface | 5 décembre 2026 | Scaffold React, pages publiques, espace étudiant, espace enseignant, espace admin |
| 4 — Catalogue commercial | 5–7 décembre 2026 | Catégories, panier, coupons, checkout, pages associées, tests Phase 4, mise à jour du README |

Le 7 décembre 2026, un commit `refactor: remove quiz history feature` retire l’historique des tentatives de quiz qui avait été ajouté en phase 4. La version livrée calcule le score à la soumission et ne le conserve pas en base.

---

## 4. Modélisation UML

Les diagrammes suivent le code actuel (après suppression de l’historique de quiz).

### 4.1 Diagramme de cas d’utilisation

```mermaid
flowchart LR
  visiteur([Visiteur])
  etudiant([Etudiant])
  enseignant([Enseignant])
  admin([Administrateur])

  visiteur --> UC1[Consulter le catalogue]
  visiteur --> UC2[Voir le detail d un cours]
  visiteur --> UC3[S inscrire]
  visiteur --> UC4[Se connecter]

  etudiant --> UC1
  etudiant --> UC5[Gerer le panier]
  etudiant --> UC6[Appliquer un coupon]
  etudiant --> UC7[Valider le checkout]
  etudiant --> UC8[S inscrire a un cours]
  etudiant --> UC9[Suivre une lecon video]
  etudiant --> UC10[Mettre a jour la progression]
  etudiant --> UC11[Passer un quiz]

  enseignant --> UC12[Gerer ses cours]
  enseignant --> UC13[Gerer les lecons]
  enseignant --> UC14[Creer un quiz]

  admin --> UC15[Gerer les utilisateurs]
  admin --> UC16[Supprimer un cours]
  admin --> UC17[Gerer categories et coupons]
```

### 4.2 Diagramme de classes (domaine)

```mermaid
classDiagram
  class User {
    +id
    +name
    +email
    +password
    +role
    +isStudent()
    +isTeacher()
    +isAdmin()
  }
  class Category {
    +id
    +name
    +slug
  }
  class Course {
    +id
    +title
    +description
    +category
    +price
    +teacher_id
    +category_id
  }
  class Lesson {
    +id
    +title
    +video_url
    +position
  }
  class Quiz {
    +id
    +title
    +grade(answers)
  }
  class Question {
    +id
    +text
    +options
    +correct_index
  }
  class Enrollment {
    +id
    +enrolled_at
    +progress
  }
  class Payment {
    +id
    +amount
    +coupon_code
    +status
    +process()
  }
  class CartItem {
    +id
  }
  class Coupon {
    +id
    +code
    +discount_percent
    +expires_at
    +is_active
    +isValid()
    +discountedPrice()
  }

  User "1" --> "*" Course : enseigne
  User "1" --> "*" Enrollment : suit
  User "1" --> "*" CartItem : possede
  Category "1" --> "*" Course
  Course "1" --> "*" Lesson
  Course "1" --> "*" Quiz
  Course "1" --> "*" Enrollment
  Course "1" --> "*" CartItem
  Quiz "1" --> "*" Question
  Enrollment "1" --> "0..1" Payment
```

Cardinalités reprises des clés étrangères :

- un utilisateur enseigne plusieurs cours (`courses.teacher_id`) ;
- une catégorie regroupe plusieurs cours (`courses.category_id`, suppression de la catégorie met la clé à `NULL`) ;
- un cours possède plusieurs leçons, quiz et inscriptions (suppression du cours en cascade) ;
- un quiz possède plusieurs questions (suppression en cascade) ;
- une inscription a au plus un paiement (`payments.enrollment_id`) ;
- un coupon n’est pas lié par clé étrangère : son code est recopié dans `payments.coupon_code`.

### 4.3 Diagramme de séquence — connexion

```mermaid
sequenceDiagram
  actor Etudiant
  participant React
  participant Axios
  participant Laravel
  participant MySQL

  Etudiant->>React: email + mot de passe
  React->>Axios: POST /api/login
  Axios->>Laravel: JSON
  Laravel->>MySQL: chercher l utilisateur
  Laravel->>Laravel: Hash::check
  Laravel->>MySQL: creer personal_access_tokens
  Laravel-->>React: user + token
  React->>React: localStorage auth_token
  React->>Axios: GET /api/me + Bearer
  Axios->>Laravel: Authorization Bearer
  Laravel-->>React: profil
```

### 4.4 Diagramme de séquence — checkout

```mermaid
sequenceDiagram
  actor Etudiant
  participant React
  participant CartController
  participant DB

  Etudiant->>React: code coupon optionnel
  React->>CartController: POST /api/checkout
  CartController->>DB: charger cart_items
  CartController->>CartController: verifier le coupon
  loop chaque cours du panier
    CartController->>DB: creer enrollment
    alt prix superieur a 0
      CartController->>DB: creer payment completed
    end
  end
  CartController->>DB: vider le panier
  CartController-->>React: inscriptions + recapitulatif
```

### 4.5 Diagramme d’activité — correction d’un quiz

1. L’étudiant ouvre `GET /api/quizzes/{quiz}` (accès refusé s’il n’est pas autorisé).
2. Il envoie `POST /api/quizzes/{quiz}/submit` avec une map `{ question_id: index_choisi }`.
3. Le contrôleur vérifie l’inscription au cours.
4. `Quiz::grade()` compare chaque index à `correct_index`.
5. La réponse contient le nombre de bonnes réponses, le total, le score en pourcentage, `passed` si le score est au moins 50, et le détail question par question.
6. Aucune ligne n’est écrite en base : le résultat vit uniquement dans la réponse HTTP et dans l’état React de la page.

---

## 5. Architecture de l’application

L’application est un monorepo à deux processus.

```mermaid
flowchart TB
  browser[Navigateur]
  react[React 19 + Vite port 5173]
  axios[Client Axios + jeton Bearer]
  api[Laravel 13 API port 8000]
  sanctum[Sanctum + RoleMiddleware + Policies]
  mysql[(MySQL e_learning)]

  browser --> react
  react --> axios
  axios -->|HTTP JSON /api| api
  api --> sanctum
  sanctum --> mysql
```

| Couche | Rôle | Emplacement |
| --- | --- | --- |
| Présentation | Pages, navigation, formulaires, styles | `frontend/src` |
| Accès HTTP | Instance Axios, intercepteur, messages d’erreur | `frontend/src/api/client.js` |
| État d’auth | Utilisateur courant, login, register, logout | `frontend/src/context/AuthContext.jsx` |
| Routage UI | Routes publiques et routes protégées par rôle | `frontend/src/App.jsx`, `ProtectedRoute.jsx` |
| API | Contrôleurs REST | `backend/app/Http/Controllers/Api` |
| Validation | Form Requests | `backend/app/Http/Requests` |
| Contrat JSON | API Resources | `backend/app/Http/Resources` |
| Autorisation | `CoursePolicy`, middleware `role` | `backend/app/Policies`, `backend/app/Http/Middleware` |
| Persistance | Eloquent + migrations | `backend/app/Models`, `backend/database/migrations` |

Le frontend ne parle jamais à MySQL. Laravel est la seule porte d’écriture. Le routage React améliore l’expérience (un étudiant ne voit pas le menu admin), mais la sécurité réelle est dans `auth:sanctum`, `RoleMiddleware` et `CoursePolicy`.

`bootstrap/app.php` force le rendu JSON des erreurs pour tout chemin `api/*`, ce qui évite les pages HTML d’erreur Laravel lorsque React appelle l’API.

---

## 6. Technologies utilisées

### Backend

| Technologie | Version déclarée | Usage |
| --- | --- | --- |
| PHP | `^8.3` (README : testé en 8.5) | Langage serveur |
| Laravel | `^13.17` | Framework, routage, Eloquent, validation |
| Laravel Sanctum | `^4.5` | Jetons d’API personnels |
| MySQL 8+ / MariaDB | — | Base `e_learning` et base de test `e_learning_test` |
| PHPUnit | `^12.5` | Tests Feature et Unit |
| Laravel Pint | `^1.27` | Style PHP |
| Faker | `^1.23` | Factories de test |

### Frontend

| Technologie | Version déclarée | Usage |
| --- | --- | --- |
| React | `^19.3` | Interface |
| React DOM | `^19.3` | Rendu navigateur |
| React Router | `^7.18` | Routes SPA |
| Axios | `^1.22` | Appels HTTP |
| Vite | `^8.4` | Serveur de développement et build |
| Oxlint | `^1.94` | Lint (`npm run lint`) |

Le frontend est en JavaScript (JSX), sans TypeScript. Les styles sont du CSS maison (`variables.css`, `base.css`, `components.css`, `pages.css`), sans bibliothèque d’UI.

### Outillage

- Git et GitHub (`origin` : `WakDev2024/e-learning-platform`, branche `main`).
- Variables d’environnement : `backend/.env` (base, `APP_KEY`, `FRONTEND_URL`) et `frontend/.env` (`VITE_API_URL`).
- Health check Laravel : `GET /up`.

---

## 7. Conception de la base de données

SGBD : MySQL, encodage prévu `utf8mb4`. Nom logique : `e_learning`. Les tests PHPUnit utilisent `e_learning_test` (`backend/phpunit.xml`) avec `RefreshDatabase`.

### 7.1 Tables métier

**users**

| Colonne | Type | Contrainte |
| --- | --- | --- |
| id | bigint | PK |
| name | string | obligatoire |
| email | string | unique |
| password | string | hash |
| role | enum `student`, `teacher`, `admin` | défaut `student`, index |
| email_verified_at | timestamp | nullable |
| timestamps | | |

**categories**

| Colonne | Type | Contrainte |
| --- | --- | --- |
| id | bigint | PK |
| name | string | unique |
| slug | string | unique |

**courses**

| Colonne | Type | Contrainte |
| --- | --- | --- |
| id | bigint | PK |
| title | string | |
| description | text | nullable |
| category | string | index, libellé dénormalisé |
| category_id | FK | nullable, `nullOnDelete` |
| price | decimal(8,2) | défaut 0 |
| teacher_id | FK users | `cascadeOnDelete` |

Le couple `category` (texte) et `category_id` (clé étrangère) vient d’une évolution : la catégorie texte existait dès la première migration, la table `categories` a été ajoutée ensuite. `CourseController::syncCategoryFields()` aligne les deux champs à l’enregistrement.

**lessons** : `title`, `video_url`, `position`, `course_id` (cascade).

**quizzes** : `title`, `course_id` (cascade).

**questions** : `quiz_id` (cascade), `text`, `options` (JSON), `correct_index`.

**enrollments** : `student_id`, `course_id`, `enrolled_at`, `progress` (float, défaut 0). Unicité `(student_id, course_id)`.

**payments** : `enrollment_id` nullable (`nullOnDelete`), `amount`, `coupon_code` nullable, `status` (défaut `completed` en schéma ; le code métier part de `pending` puis appelle `process()`).

**coupons** : `code` unique, `discount_percent`, `expires_at` nullable, `is_active`.

**cart_items** : `student_id`, `course_id`, unicité du couple.

### 7.2 Tables techniques Laravel

`password_reset_tokens`, `sessions`, `cache`, `jobs`, `personal_access_tokens` (Sanctum). Le flux actuel d’authentification utilise les jetons Sanctum. La réinitialisation de mot de passe par e-mail n’est pas exposée dans l’API métier.

### 7.3 Intégrité

- Suppression d’un enseignant : ses cours partent en cascade, puis leçons, quiz, questions et inscriptions.
- Suppression d’un cours : leçons, quiz, inscriptions et lignes de panier partent en cascade.
- Suppression d’une catégorie : `courses.category_id` devient `NULL`, le texte `category` reste.
- Un paiement orphelin est possible si l’inscription est supprimée (`nullOnDelete`).

---

## 8. Développement du frontend React

### 8.1 Organisation

```
frontend/src
  api/client.js              client HTTP
  context/AuthContext.jsx    session
  components/                Navbar, ProtectedRoute, CourseCard, LoadingSpinner
  pages/                     accueil, détail, login, register
  pages/student/             mes cours, lecteur, quiz, panier
  pages/teacher/             tableau de bord, formulaire cours, leçons, quiz
  pages/admin/               utilisateurs, cours, catalogue
  styles/                    CSS global
```

`main.jsx` enveloppe l’application dans `BrowserRouter` et `AuthProvider`.

### 8.2 Routes

| Chemin | Accès | Page |
| --- | --- | --- |
| `/` | public | Catalogue, recherche, filtre |
| `/courses/:id` | public | Fiche cours, inscription ou ajout au panier |
| `/login`, `/register` | public | Authentification |
| `/my-courses` | étudiant | Cours suivis et progression |
| `/courses/:id/learn` | étudiant | Lecteur de leçons et quiz du cours |
| `/quizzes/:id` | étudiant | Passage du quiz |
| `/cart` | étudiant | Panier, coupon, checkout |
| `/teacher` | enseignant | Tableau de bord |
| `/teacher/courses/new` et `.../edit` | enseignant | Formulaire cours |
| `/teacher/courses/:id/lessons` | enseignant | Leçons |
| `/teacher/courses/:id/quizzes/new` | enseignant | Création de quiz |
| `/admin/users` | admin | Utilisateurs |
| `/admin/courses` | admin | Cours |
| `/admin/catalog` | admin | Catégories et coupons |
| `*` | | Redirection vers `/` |

`ProtectedRoute` attend la fin du chargement du profil, renvoie vers `/login` si aucun utilisateur n’est connu, et affiche un message d’accès refusé si le rôle ne correspond pas.

### 8.3 Choix d’interface

- La barre de navigation change selon `user.role`.
- Le catalogue réutilise `CourseCard` et les catégories renvoyées par l’API (`response.data.categories`).
- Le lecteur convertit les URL YouTube (`watch?v=` et `youtu.be`) en URL `embed`, et lit un fichier `.mp4`, `.webm` ou `.ogg` dans une balise vidéo.
- La progression est envoyée par `PATCH /enrollments/{id}/progress` lorsque l’étudiant avance de leçon.
- Le quiz garde les réponses dans l’état local, poste la map d’index, puis affiche score, réussite et correction.
- Les erreurs API passent par `getErrorMessage`, qui lit d’abord `errors` (validation Laravel 422), puis `message`.

Il n’y a pas de gestionnaire d’état global autre que le contexte d’authentification. Chaque page charge ses données avec `useEffect` et `useState`.

---

## 9. Développement du backend Laravel

### 9.1 Style

L’API suit le découpage Laravel classique :

- **routes** fines dans `routes/api.php` ;
- **Form Requests** pour la validation (auth, cours, leçons, quiz, progression, admin) ;
- **Resources** pour stabiliser le JSON (`UserResource`, `CourseResource`, `LessonResource`, `QuizResource`, `QuestionResource`, `EnrollmentResource`, `PaymentResource`, `CategoryResource`, `CouponResource`) ;
- **Policies** pour les règles liées à un cours ;
- **middleware `role`** pour les familles de routes.

Les groupes de routes :

1. public : register, login, catégories, catalogue ;
2. `auth:sanctum` : logout, profil, lecture des leçons et quiz ;
3. `role:teacher,admin` : création, modification, suppression de cours ;
4. `role:teacher` : leçons et création de quiz ;
5. `role:student` : inscription, progression, soumission de quiz, panier, coupon, checkout ;
6. `role:admin` préfixe `/admin` : utilisateurs, cours, catégories, coupons.

### 9.2 Authentification

`AuthController` crée un jeton Sanctum nommé `api-token` à l’inscription et à la connexion. La déconnexion supprime le jeton courant. Le mot de passe est vérifié avec `Hash::check`. Un échec renvoie 401 sans préciser si l’e-mail existe.

`RegisterRequest` limite le rôle public à `student` et `teacher`.

### 9.3 Autorisation

`CoursePolicy` :

| Ability | Règle |
| --- | --- |
| `create` | enseignant ou admin |
| `update` / `delete` | admin, ou enseignant propriétaire |
| `manageContent` | enseignant propriétaire uniquement |
| `accessContent` | admin, enseignant propriétaire, ou étudiant inscrit |

`RoleMiddleware` répond 403 si l’utilisateur authentifié n’a pas l’un des rôles demandés.

### 9.4 Points métier

- **Cours.** Filtres `category`, `category_id`, `search` (titre, description, catégorie), `teacher_id`. Compteurs de leçons, quiz et inscriptions.
- **Leçons.** Création, mise à jour, suppression, ordre par `position`.
- **Quiz.** Création transactionnelle du quiz et de ses questions. Correction dans le modèle, seuil 50 %.
- **Inscription.** Transaction : enrollment, paiement simulé si le prix est positif, retrait éventuel du panier. Conflit 409 si déjà inscrit.
- **Panier.** Ajout refusé si déjà inscrit ou déjà dans le panier. Checkout transactionnel, application du pourcentage, vidage du panier.
- **Admin.** Liste filtrable par rôle, création (y compris admin), mise à jour, suppression d’utilisateur, liste et suppression de cours.

Le seeder crée 1 admin, 2 enseignants, 3 étudiants, 3 catégories (Web Development, Data Science, Design), 4 cours (dont deux gratuits), des leçons, des quiz et des inscriptions d’exemple.

---

## 10. Communication entre React et Laravel

### 10.1 Contrat

- Base URL : `VITE_API_URL` ou `http://localhost:8000/api`.
- Format : JSON (`Accept` et `Content-Type` : `application/json`).
- Succès métier : enveloppe `{ data: ... }` produite par les API Resources, parfois complétée (`categories`, `subtotal`, `summary`).
- Auth : `POST /login` et `POST /register` renvoient `{ user, token }`.
- Erreurs : `{ message }` ou `{ message, errors }` (validation).

### 10.2 Jeton

1. Login ou register stocke `token` dans `localStorage` sous la clé `auth_token`.
2. L’intercepteur Axios ajoute `Authorization: Bearer <token>` à chaque requête.
3. Au chargement, si un jeton existe, `GET /api/me` restaure l’utilisateur. Un échec efface le jeton.
4. Logout appelle `POST /api/logout` puis retire le jeton local, y compris si l’appel réseau échoue (`finally`).

Sanctum est utilisé en mode jeton Bearer, pas en mode cookie SPA (`supports_credentials` est à `false` dans `config/cors.php`). Le navigateur n’envoie donc pas de cookie de session cross-origin.

### 10.3 CORS

Les chemins `api/*` acceptent l’origine `FRONTEND_URL`. Sans cette variable alignée sur le port Vite (5173), le navigateur bloque les appels.

### 10.4 Exemples d’échanges

**Catalogue**

`GET /api/courses?search=laravel&category=Web%20Development`  
Réponse : liste `data` + tableau `categories`.

**Soumission de quiz**

`POST /api/quizzes/3/submit`  
Corps : `{ "answers": { "12": 1, "13": 0 } }`  
Réponse : `score`, `passed`, `correct_count`, `total_questions`, `breakdown`.

**Checkout**

`POST /api/checkout`  
Corps : `{ "coupon_code": "WELCOME20" }`  
Réponse : message, `enrollments`, `summary` (sous-total, remise, total, code).

---

## 11. Fonctionnalités implémentées

### Visiteur et compte

- Inscription étudiant ou enseignant, connexion, déconnexion, restauration de session.
- Catalogue avec recherche et filtre de catégorie.
- Fiche cours publique (le contenu détaillé des leçons n’est chargé que si la policy l’autorise).

### Étudiant

- Ajout au panier, retrait, refus des doublons et des cours déjà suivis.
- Coupon : validation puis remise en pourcentage au checkout.
- Inscription directe depuis la fiche cours.
- Liste « Mes cours ».
- Lecteur : playlist, embed YouTube ou fichier vidéo, sauvegarde de la progression.
- Quiz à correction immédiate et seuil de réussite à 50 %.

### Enseignant

- Tableau de bord de ses cours.
- Création et édition (titre, description, catégorie, prix).
- Gestion des leçons (titre, URL, position).
- Création d’un quiz avec plusieurs questions, options et bonne réponse.
- Impossibilité de modifier le cours d’un autre enseignant (testée).

### Administrateur

- Liste, création, modification et suppression d’utilisateurs, filtre par rôle.
- Liste et suppression de cours.
- Création et suppression de catégories (slug généré, ex. `cloud-computing`).
- Création et suppression de coupons.

### Hors périmètre de la version actuelle

Ces éléments ne sont pas implémentés dans le code livré :

- paiement réel (Stripe, PayPal, etc.) ;
- envoi d’e-mails (vérification, mot de passe oublié) ;
- historique persistant des tentatives de quiz (ajouté puis retiré) ;
- téléversement de vidéos (seule une URL est stockée) ;
- forums, certificats, avis, notifications ;
- tests automatisés de l’interface React (le frontend a un linter, pas de suite Jest/Vitest ni de tests bout en bout).

---

## 12. Tests réalisés

### 12.1 Tests automatisés backend

Commande : `php artisan test` dans `backend/`.  
Base : MySQL `e_learning_test`, migrations rejouées à chaque test (`RefreshDatabase`).  
Authentification de test : `Sanctum::actingAs`.

| Fichier | Cas couverts |
| --- | --- |
| `tests/Feature/AuthTest.php` | Inscription étudiant et enseignant ; refus du rôle admin à l’inscription publique ; login, profil, logout ; refus de `GET /me` sans jeton |
| `tests/Feature/CourseAndLessonTest.php` | Filtre catalogue ; CRUD du cours par son enseignant et refus sur le cours d’un autre ; gestion des leçons ; étudiant non inscrit bloqué |
| `tests/Feature/EnrollmentTest.php` | Inscription payante et gratuite ; refus du doublon ; progression limitée au propriétaire |
| `tests/Feature/QuizTest.php` | Création de quiz par l’enseignant ; score automatique pour un étudiant inscrit |
| `tests/Feature/AdminTest.php` | Gestion utilisateurs et cours ; interdiction pour un non-admin |
| `tests/Feature/Phase4Test.php` | Synchronisation catégorie / cours ; CRUD catégories admin ; panier, coupon et checkout |
| `tests/Feature/ExampleTest.php` | Réponse HTTP de la route web de démo |
| `tests/Unit/ExampleTest.php` | Test unitaire d’exemple du squelette Laravel |

Les tests Feature portent sur les règles sensibles : rôles, propriété du cours, doublon d’inscription, note de quiz, coupon. Ils constituent la preuve automatisée du contrat API.

### 12.2 Vérifications frontend

- `npm run lint` (Oxlint) contrôle le style du code React.
- `npm run build` produit le bundle de production Vite.
- Il n’existe pas de tests de composants ni de parcours navigateur automatisés dans `frontend/`.

### 12.3 Recette manuelle suggérée

La recette suivante correspond aux comptes du seeder et aux parcours codés :

1. Ouvrir le catalogue sans compte, filtrer une catégorie, ouvrir une fiche.
2. S’inscrire en étudiant, ajouter un cours payant au panier, appliquer `WELCOME20`, valider.
3. Ouvrir le lecteur, changer de leçon, vérifier que la progression est enregistrée.
4. Soumettre un quiz et contrôler le score affiché.
5. Se connecter en `teacher1@elearning.test`, créer un cours, une leçon et un quiz.
6. Se connecter en admin, créer une catégorie et un coupon, supprimer un cours de test.

---

## 13. Difficultés rencontrées et solutions adoptées

Les points suivants sont lisibles dans le code et dans l’historique Git. Ils correspondent à des problèmes réels de ce type de projet.

### Deux origines HTTP

React tourne sur le port 5173 et Laravel sur le port 8000. Le navigateur applique la politique CORS.  
**Solution :** `config/cors.php` n’autorise que `FRONTEND_URL`, et le client Axios pointe vers `VITE_API_URL`. Les identifiants ne sont pas envoyés en cookies ; le jeton voyage dans l’en-tête `Authorization`.

### Sécurité de l’interface insuffisante seule

Masquer un lien admin ne protège pas l’API.  
**Solution :** double contrôle. `ProtectedRoute` guide l’utilisateur. `auth:sanctum`, `RoleMiddleware` et `CoursePolicy` refusent l’appel (401 ou 403). Les tests Feature vérifient ces refus.

### Fuite du corrigé

Si `correct_index` partait dans chaque `GET /quizzes/{id}`, l’étudiant pourrait lire la réponse dans l’onglet réseau.  
**Solution :** `QuestionResource` n’inclut `correct_index` que pour l’admin ou l’enseignant du cours. Le détail n’arrive à l’étudiant qu’après `submit`, dans le `breakdown`.

### Évolution du modèle de catégorie

La première version stockait la catégorie comme simple chaîne. La phase 4 ajoute une table, un slug et un filtre par identifiant, sans casser les cours existants.  
**Solution :** colonne `category` conservée et `category_id` nullable. À l’écriture, le contrôleur resynchronise le nom et l’identifiant. Le catalogue accepte encore `?category=` (texte) et `?category_id=`.

### Paiement sans prestataire

Brancher un vrai paiement dépasse le cadre du projet et exige des clés secrètes.  
**Solution :** `Payment::process()` simule un succès immédiat. Les cours à prix 0 ne créent pas de ligne `payments`. Le coupon est appliqué avant l’enregistrement du montant payé.

### Historique de quiz retiré

Les commits du 5 décembre ajoutent un historique de tentatives ; le commit du 7 décembre le retire (`refactor: remove quiz history feature`). Le code actuel ne contient plus de modèle ni de table de tentatives.  
**Solution retenue :** calculer le score à la volée et l’afficher dans la page. La conséquence est qu’un rafraîchissement perd le dernier résultat, et qu’aucune moyenne n’est disponible pour l’enseignant.

### Progression déclarée par le client

Le pourcentage est envoyé par le navigateur. Un client peut donc envoyer 100 sans avoir regardé les vidéos.  
**Solution actuelle :** validation de la valeur et contrôle que l’inscription appartient à l’étudiant connecté. Un calcul serveur (leçons vues / leçons totales) reste une amélioration.

### Tests dépendants de MySQL

PHPUnit est configuré sur MySQL (`e_learning_test`), pas sur SQLite en mémoire. La suite échoue si la base de test n’existe pas.  
**Solution documentée dans le README :** créer les deux bases, puis lancer `php artisan test`. L’avantage est de tester le même moteur que la production (JSON, enums, clés étrangères).

---

## 14. Utilisation de Git et GitHub

### Dépôt

- Remote : `https://github.com/WakDev2024/e-learning-platform.git`
- Branche de travail observée : `main`, suivie de `origin/main`
- 19 commits, du 4 au 7 décembre 2026
- Un seul auteur Git : Hassan Wakrimi

### Discipline de commits

Les messages suivent un style conventionnel et lisible :

- `chore(backend):` initialisation Laravel, Sanctum, MySQL ;
- `feat(backend):` et `feat(frontend):` pour les fonctionnalités ;
- `test(backend):` pour les suites PHPUnit ;
- `docs:` pour le README ;
- `refactor:` pour le retrait de l’historique de quiz.

Le découpage est vertical par couche (migrations, resources, endpoints, tests, puis pages React), ce qui permet de relire le projet dans l’ordre de construction.

### Fichiers sensibles

Les secrets ne sont pas destinés au dépôt : `backend/.env` et `frontend/.env` sont des copies locales de `.env.example`. Le README explique `APP_KEY`, les identifiants MySQL et `VITE_API_URL`.

### Limite à mentionner dans un rendu de binôme

Comme tous les commits portent le même nom, GitHub ne montre pas la contribution du second membre. Pour un rendu scolaire, le binôme peut :

- commiter chacun avec son propre compte sur les prochains changements ;
- ou documenter dans ce rapport la répartition réelle (section 3), indépendamment de l’auteur Git.

Aucune pull request n’est visible dans l’historique local : le travail a été intégré directement sur `main`.

---

## 15. Conclusion et perspectives d’amélioration

### Conclusion

La plateforme livrée est une application à deux tiers opérationnelle. Laravel 13 expose une API REST protégée par Sanctum, un middleware de rôle et une policy de cours. React 19 consomme cette API, route l’utilisateur selon son rôle et couvre le parcours principal : catalogue, compte, cours, leçons vidéo, quiz noté, panier, coupon et administration.

La base MySQL relie utilisateurs, catégories, cours, leçons, quiz, inscriptions, paiements simulés, panier et coupons, avec des suppressions en cascade cohérentes. Les tests PHPUnit verrouillent les règles les plus sensibles (auth, propriété des cours, inscription, note, checkout). Le README permet de réinstaller le projet (deux bases, migrations, seeder, deux serveurs).

Le périmètre est celui d’un projet pédagogique abouti sur le cœur métier, avec des simplifications assumées : paiement fictif, progression envoyée par le client, résultat de quiz non historisé, pas de tests d’interface automatisés.

### Perspectives

1. **Persister les tentatives de quiz** (table `quiz_attempts`) pour afficher l’historique étudiant et la moyenne enseignant, sans renvoyer le corrigé avant la soumission.
2. **Calculer la progression côté serveur** à partir des leçons marquées comme vues, plutôt que d’accepter un pourcentage arbitraire.
3. **Brancher un paiement réel** (intention de paiement, webhook, statuts `pending` / `failed`) et n’inscrire l’étudiant qu’après confirmation.
4. **Héberger les vidéos** (stockage objet + URL signée) au lieu de coller une URL libre.
5. **Ajouter l’authentification par cookie httpOnly** si l’on veut réduire l’exposition du jeton dans `localStorage`.
6. **Couvrir le frontend** avec des tests de composants et un parcours bout en bout (inscription, checkout, quiz).
7. **Introduire la réinitialisation de mot de passe**, la vérification d’e-mail et une pagination du catalogue.
8. **Déployer** l’API et le build Vite (HTTPS, `FRONTEND_URL` de production, migrations en CI).
9. **Faire apparaître les deux membres dans Git** par des commits signés de chaque compte, et passer par des pull requests pour la revue.

---

## Annexe — Cartographie des endpoints

Préfixe : `/api`.

| Méthode | Chemin | Accès |
| --- | --- | --- |
| POST | `/register`, `/login` | public |
| GET | `/categories`, `/courses`, `/courses/{course}` | public |
| POST | `/logout` | authentifié |
| GET | `/me` | authentifié |
| GET | `/courses/{course}/lessons`, `/courses/{course}/quizzes`, `/quizzes/{quiz}` | authentifié + policy contenu |
| POST | `/courses` | teacher, admin |
| PUT | `/courses/{course}` | teacher propriétaire ou admin |
| DELETE | `/courses/{course}` | teacher propriétaire ou admin |
| POST | `/courses/{course}/lessons` | teacher propriétaire |
| PUT | `/lessons/{lesson}` | teacher propriétaire |
| DELETE | `/lessons/{lesson}` | teacher propriétaire |
| POST | `/courses/{course}/quizzes` | teacher propriétaire |
| POST | `/courses/{course}/enroll` | student |
| GET | `/my-courses` | student |
| PATCH | `/enrollments/{enrollment}/progress` | student propriétaire |
| POST | `/quizzes/{quiz}/submit` | student inscrit |
| GET, POST | `/cart` | student |
| DELETE | `/cart/{course}` | student |
| POST | `/coupons/validate`, `/checkout` | student |
| GET, POST | `/admin/users` | admin |
| PUT, DELETE | `/admin/users/{user}` | admin |
| GET | `/admin/courses` | admin |
| DELETE | `/admin/courses/{course}` | admin |
| POST, DELETE | `/admin/categories` | admin |
| GET, POST, DELETE | `/admin/coupons` | admin |
