"use client";

import { Button } from "@/components/ui/button";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
const X = () => {
  const projects = useQuery(api.projects.get);

  const createProject = useMutation(api.projects.create);

  return (
    <div className="flex flex-col gap-2">
      <Button
        onClick={() => createProject({ name: "New Project" })}
        className="w-auto"
      >
        Add New
      </Button>
      {projects?.map((project) => (
        <div className="border rounded p-2 flex flex-row" key={project._id}>
          <div className="w-1/2">{project.name}</div>
          <div className="w-auto">Owner ID: {`${project.ownerId}`}</div>
        </div>
      ))}
    </div>
  );
};

export default X;
