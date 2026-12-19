# Windows PowerShell 5.1, STA. Keep DeepL open in Text mode.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Windows.Forms
[Console]::InputEncoding = [Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
function Log($s) {}
function Controls($type, $name) {
 foreach($e in $root.FindAll([System.Windows.Automation.TreeScope]::Descendants,[System.Windows.Automation.Condition]::TrueCondition)) {
  try { if($e.Current.ControlType -eq $type -and $e.Current.Name -like $name -and !$e.Current.IsOffscreen) { $e } } catch {}
 }
}
function Source {
 $a = @(Controls ([System.Windows.Automation.ControlType]::Edit) 'Source text')
 if($a.Count -ne 1) { throw "Expected one named Source text control; found $($a.Count)" }
 $a[0]
}
function FocusSource {
 $e = Source; $e.SetFocus(); Start-Sleep -Milliseconds 200
 if(![System.Windows.Automation.Automation]::Compare($e,[System.Windows.Automation.AutomationElement]::FocusedElement)) { throw 'Source focus not verified' }
}
function CheckLanguage {
 $a = @(Controls ([System.Windows.Automation.ControlType]::Button) 'Select target language. Currently selected: English*')
 if($a.Count -ne 1) { throw 'Set DeepL target language to English before running.' }
}
function CopyResult {
 $a = @(Controls ([System.Windows.Automation.ControlType]::Button) 'Copy to clipboard' | Where-Object { $_.Current.IsEnabled -and $_.Current.BoundingRectangle.Left -gt ($root.Current.BoundingRectangle.Left + $root.Current.BoundingRectangle.Width / 2) })
 if($a.Count -ne 1) { return }
 $pattern = $null
 if($a[0].TryGetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern,[ref]$pattern)) {
  $marker = [guid]::NewGuid().ToString()
  [Windows.Forms.Clipboard]::SetText($marker)
  $pattern.Invoke(); Start-Sleep -Milliseconds 700
  $v = [Windows.Forms.Clipboard]::GetText().Trim()
  if($v -ne $marker -and $v) { $v }
 }
}
$sample = [Console]::In.ReadToEnd()
$samples = @($sample)
$response = @{error='Translation failed'}
$old = $null; $saved = $false; $passed = 0; $previous = ''
try {
 if([Threading.Thread]::CurrentThread.ApartmentState -ne 'STA') { throw 'Run with powershell.exe -STA.' }
 $old = [Windows.Forms.Clipboard]::GetDataObject(); $saved = $true
 $p = Get-Process | Where-Object { $_.ProcessName -match 'DeepL' -and $_.MainWindowHandle -ne 0 } | Select-Object -First 1
 if(!$p) { throw 'Open DeepL Desktop in Text mode.' }
 $root = [System.Windows.Automation.AutomationElement]::FromHandle($p.MainWindowHandle)
 $shell = New-Object -ComObject WScript.Shell
 if(!$shell.AppActivate($p.Id)) { throw 'Could not activate DeepL.' }
 Start-Sleep -Milliseconds 500
 Log ('Window: ' + $root.Current.Name)
 CheckLanguage
 foreach($sample in $samples) {
  Log "--- Test $($passed + 1) of $($samples.Count) ---"
  CheckLanguage
  FocusSource
  [Windows.Forms.SendKeys]::SendWait('^a'); [Windows.Forms.SendKeys]::SendWait('{BACKSPACE}')
  $deadline = (Get-Date).AddSeconds(12); $cleared = $false
  while((Get-Date) -lt $deadline) {
   $results = @(Controls ([System.Windows.Automation.ControlType]::Edit) 'Translation results')
   if($results.Count -eq 0) { $cleared = $true; break }
   if($results.Count -eq 1) {
    $vp = $null; $tp = $null
    if($results[0].TryGetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern,[ref]$vp)) { if([string]::IsNullOrWhiteSpace($vp.Current.Value)) { $cleared = $true; break } }
    elseif($results[0].TryGetCurrentPattern([System.Windows.Automation.TextPattern]::Pattern,[ref]$tp)) { if([string]::IsNullOrWhiteSpace($tp.DocumentRange.GetText(-1))) { $cleared = $true; break } }
   }
   Start-Sleep -Milliseconds 400
  }
  if(!$cleared) { throw 'Could not verify previous translation cleared.' }
  Log 'Previous result cleared.'
  FocusSource
  [Windows.Forms.Clipboard]::SetText($sample); [Windows.Forms.SendKeys]::SendWait('^v')
  Log ('Submitted: ' + $sample)
  Start-Sleep -Seconds 3
  $deadline = (Get-Date).AddSeconds(30); $result = $null; $last = ''
  while((Get-Date) -lt $deadline) {
   $candidate = CopyResult
   if($candidate -and ($candidate -ne $sample -or $sample -notmatch '[^\u0000-\u007F]') -and $candidate -ne $previous -and $candidate -match '[A-Za-z]' -and $candidate -notmatch '[\u3400-\u9FFF]') {
    if($candidate -eq $last) { $result = $candidate; break }
    $last = $candidate
   } else { $last = '' }
   Start-Sleep -Milliseconds 800
  }
  if(!$result) { throw 'No stable fresh English-looking translation retrieved.' }
  $response = @{translation=$result}
  $previous = $result; $passed++
 }
} catch { $response = @{error=$_.Exception.Message} }
finally {
 if($saved) { try { if($null -eq $old) { [Windows.Forms.Clipboard]::Clear() } else { [Windows.Forms.Clipboard]::SetDataObject($old,$true) }; Log 'Clipboard restoration attempted successfully.' } catch { $response = @{error='Clipboard restoration failed: ' + $_.Exception.Message} } }
 Log "SUMMARY: $passed of $($samples.Count) passed."

}
[Console]::WriteLine(($response | ConvertTo-Json -Compress))
