## system.ts

getRecentMessages, internalKey, conversationId and limit
1. validate internal key
2. query with index 
3. limit
4. return slice

updateConversationTitle internalKey, conversationId, title
1. validate internal key
2. patch title and updatedAt


getProjectFiles internalkey, projectId
1. validate internal key
2. query files with index



getFileById internalkey, fileId
1. validate internal key
2. get file using fileId

updateFile internalKey, fileId, content
1. validate internal key
2. check if file exist
3. patch file and updateAt
4. return fileId

createFile internalKey, projectId, name, content, parentId (optional)
1. validate internal key
2. get all files in the parent directory
3. check existing file name eq and type is file
4. insert file

createFiles internalKey, projectId, parentId, files (array of name and content)
1. validate internal key
2. check existing file name eq and type is file
3. results (checks if any of file name clash)
4. return result


createFolder internalKey projectId, name, parentId





renameFile




deleteFile