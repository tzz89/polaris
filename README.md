## Stop
6.02 -july 05
6.45 -july 06
7.19 - July 07
7.38 - july 8
7.49 - july 9 (pokenmon cards)
8.22 - July 10
9.39 - July 11
10.43 - July 12
10.53 - July 15
11.26 - July 17
11.55 + part 2 39 July 18



## Packages
1. shadcn@3.6.2
2. next-themes@0.4.6 (dark-mode)



## Completed code
https://github.com/code-with-antonio/polaris



## Steps
1. set up next.js project
2. install shadcn and its components
3. install next-themes
   1. setup provider and add to root layout
4. Setup clerk
   1. change appearance of clerk
5. Setup convex (database, sync)
   1. install package
   2. setup dev deployment
   3. create provider and test
   4. create schema for type safety
   5. Setup data access protection 
      1. jwt token on clerk
   6. Combined clerk and convex providers
   7. Add protection to data access by checking identity first
6. Adding AI SDK
   1. test out a local call using route.ts
      1. app->ap->xxxx
7. install inngest
   1. install local dev server
      1. npx --ignore-script=false inngest-cli@1.15.3 dev
8. Fire crawl
9. Add Sentry
   1.  Add inngest sentry middleware
   2.  Add logger 

10. Project landing page
    1.  install react-icons
    2.  unqiue name generator
    3.  date-fns
    4.  add convex optimistic updating
11. Add project navigation (dynamic url)
12. Implement nav bar (breadcrumbs)
13. Implement project renaming
14. Install allotment
15. Create allotment panels on project view
16. install @react-symbols/icons@latest
17. code Eidtor state
    1.  Zustand





## Scripts
Running inngest
npx inngest-cli@latest dev