import { Card } from '../ui/Card';
import { PageHeader } from '../ui/PageHeader';
import { DocumentTitle } from '../ui/DocumentTitle';

function Contact() {
  return (
    <div className="flex flex-col gap-8">
      <DocumentTitle title="Teagmháil" />
      <PageHeader title="Teagmháil" description="Contact details" />
      <Card>
        <p className="text-muted">Contact information and user settings will appear here.</p>
      </Card>
    </div>
  );
}

export default Contact;
