interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function InspectDocumentPage({ params }: PageProps) {
    const { id } = await params;
    return (
        <div>{id}</div>
    )
}