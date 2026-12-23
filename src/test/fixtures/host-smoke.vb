' Deliberately uneven indentation: the foundation formatter must return no edits.
Module Smoke
Sub Main()
  Dim café$ = "Unicode 😀 and ""quotes"""
	Dim value = $"{café,-10:0.00}"
 Dim xml = <outer><child attr="1">text</child></outer>
 Dim empty = <child />
 Dim comment = <!-- raw VB: REM #Const -->
 Dim data = <![CDATA[<child/> "quoted" ]]>
#Const Enabled = True
#If Enabled Then
 Dim number = &H_FFUS
 Dim day = #12/23/2026#
 Dim letter = "x"c
 Dim continued = number + _
  1 ' keep this comment
#End If
 REM Preserve this comment exactly.
End Sub
End Module

' Incomplete syntax must also remain unchanged.
Dim unfinished = $"{value +
