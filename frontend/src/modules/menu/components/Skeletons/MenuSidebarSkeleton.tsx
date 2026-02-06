export default function MenuSidebarSkeleton() {
	return (
		<div className="w-64 bg-[#F7F7F7] min-h-screen p-6 space-y-8">
			<div className="space-y-2">
				<div className="h-8 w-24 bg-gray-200 animate-pulse rounded-lg" />
				<div className="h-4 w-40 bg-gray-100 animate-pulse rounded-md" />
			</div>

			<div className="space-y-3">
				{[1, 2, 3, 4, 5, 6].map((i) => (
					<div key={i} className="h-11 w-full bg-gray-200/50 animate-pulse rounded-xl" />
				))}
			</div>

			<div className="mt-12 h-20 w-full bg-white animate-pulse rounded-xl border border-gray-100" />
		</div>
	);
}
