import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">
        Dashboard
      </h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="h-36">
          <CardHeader>
            <CardTitle>
              Applications
            </CardTitle>
          </CardHeader>

          <CardContent>
            0
          </CardContent>
        </Card>

        <Card className="h-36">
          <CardHeader>
            <CardTitle>
              Interviews
            </CardTitle>
          </CardHeader>

          <CardContent>
            0
          </CardContent>
        </Card>
      </div>
    </div>
  );
}