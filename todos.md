## generatePayload function
1. (fileName, editorView)
2. Edge case (no characters at all) -> shortcircuit return
3. Prepare context 
   1. get cursor position (cursorPostion)
   2. get cursor line number (currentLin)
   3. get line start position (cursorInLine)
   4. previousLines [] and populate the lines
   5. nextLines []

return {
    fileName,
    code,
    currentLine
    previousLines join by ('\n')
    textBeforeCursor
    textAfterCursor
    nextLines join by ('\n')
    lineNumber
}