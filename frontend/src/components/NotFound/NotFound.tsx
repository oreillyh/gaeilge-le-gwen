import { ButtonLink } from '../ui/Button';
import { PageHeader } from '../ui/PageHeader';
import { DocumentTitle } from '../ui/DocumentTitle';

function NotFound() {
  return (
    <div className="flex flex-col gap-6">
      <DocumentTitle title="Page not found" />
      <PageHeader
        title="Níor aimsíodh an leathanach"
        description="Page not found. The link may be old or mistyped."
      />
      <ButtonLink to="/topici" className="self-start">
        Go to <span lang="ga">Topicí</span>
      </ButtonLink>
    </div>
  );
}

export default NotFound;
