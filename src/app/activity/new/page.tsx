import Card, { CardBody, CardHeader } from "@/components/ui/Card";
import ActivityForm from "@/components/activity/ActivityForm";

export default function NewActivityPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Add Activity</h1>
        <p className="text-gray-500 mt-1">Log something you read, watched, or learned about</p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-medium text-gray-500">New Activity</h2>
        </CardHeader>
        <CardBody>
          <ActivityForm />
        </CardBody>
      </Card>
    </div>
  );
}
