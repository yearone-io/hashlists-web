import { useRouter } from 'next/router';

const EditEntriesPage = () => {
  const router = useRouter();
  const { network, address } = router.query;

  return (
    <div>
      <h1>
        Edit Entries for {address} on {network}
      </h1>
      {/* Add your component logic here */}
    </div>
  );
};

export default EditEntriesPage;
