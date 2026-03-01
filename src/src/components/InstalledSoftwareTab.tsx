import { Card, CardContent, CardHeader, CardTitle } from './ui/card'

export function InstalledSoftwareTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Installed Software</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Software information coming soon...</p>
      </CardContent>
    </Card>
  )
}
