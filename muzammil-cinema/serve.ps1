$l = New-Object Net.HttpListener
$l.Prefixes.Add("http://localhost:8000/")
$l.Start()
Start-Process "http://localhost:8000/"
Write-Host "Muzammil Cinema is running. Keep this window open."
$files = @{ "/" = "index.html"; "/index.html" = "index.html"; "/three.min.js" = "three.min.js" }
while ($l.IsListening) {
  $c = $l.GetContext()
  try {
    $name = $files[$c.Request.Url.AbsolutePath]
    if ($name) {
      $b = [IO.File]::ReadAllBytes((Join-Path $PSScriptRoot $name))
      $c.Response.ContentType = if ($name -like "*.js") { "text/javascript" } else { "text/html; charset=utf-8" }
      $c.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $c.Response.StatusCode = 404 }
    $c.Response.Close()
  } catch {}
}
