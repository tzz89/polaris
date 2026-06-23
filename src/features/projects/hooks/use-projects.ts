/* eslint-disable react-hooks/purity */
// This is the convex hook
import { useMutation, useQuery } from "convex/react";

// this
import { api } from "@/../convex/_generated/api";
import { Id, Doc } from "../../../../convex/_generated/dataModel";

export const useProjects = () => {
  return useQuery(api.projects.get, {});
};

export const useProjectsPartial = (limit: number) => {
  return useQuery(api.projects.getPartial, { limit });
};

export const useCreateProject = () => {
  return useMutation(api.projects.create).withOptimisticUpdate(
    (localstore, args) => {
      const existingProjects = localstore.getQuery(api.projects.get);
      if (existingProjects !== undefined) {
        const now = Date.now();
        const newProject = {
          _id: crypto.randomUUID() as Id<"projects">,
          _creationTime: now,
          name: args.name,
          ownerId: "anonymous", // Placeholder, replace with actual user ID if available
          updatedAt: now,
        };
        localstore.setQuery(api.projects.get, {}, [
          newProject,
          ...existingProjects,
        ]);
      }
    },
  );
};
