## File explorer

endgoal ![alt text](image-1.png)

### rename file
args
    id
    newName

identity check
check if file exist
getproject
project exists
project ownership
check if file existing in the same parent folder -> get siblings (projectId and parentId) -> find existing
patch name and updatedAt

## File explorer
### index.tsx
scroll Area
scroll area title button() div with role as button, toggle button
    chevronright icon


### Collapse  funciton
- collapseKey (prev = prev + 1)
- creating "file" | "folder" | null


### use-files.ts
-useCreateFile
-useCreateFolder

####
handleCreate 

-> CreateInput type= {creating} level = {0} onSubmit (handleCreate) onCancel setCreating (null)



### useFolderContent
projectId, parentId, isEnabled
if not isEnabled, "skip"


## tree.tsx
similar to root

#### input
level
item
projectId

#### functions
useRenameFile
useDeleteFile

#### states
isOpen
isRenaming
creating


## tree-item-wrapper.tsx
context-menu (right clickable)

item
children
level
isActive
onClick
onDoubleClick
onRename
onDelete
onCreateFile
onCreateFolder
