import Card, { CardBody, CardHeader } from "@/components/ui/Card";
import ImportDropzone from "@/components/import/ImportDropzone";

export default function ImportPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Import Data</h1>
        <p className="text-gray-500 mt-1">Bulk import your bookmarks or YouTube history</p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-medium text-gray-500">Upload File</h2>
        </CardHeader>
        <CardBody>
          <ImportDropzone />
        </CardBody>
      </Card>
    </div>
  );
}
