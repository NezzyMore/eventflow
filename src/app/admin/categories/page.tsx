import { getAllCategories } from '@/app/_actions/category.actions'
import { CategoryDataTable } from './components/CategoryDataTable'
import { columns } from './components/columns'
import { CategoryDialog } from './components/CategoryDialog'
import { Button } from '@/components/ui/button'

export default async function CategoriesPage() {
  const categories = await getAllCategories()

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Category Management</h1>
        <CategoryDialog>
          <Button>Add New Category</Button>
        </CategoryDialog>
      </div>
      <CategoryDataTable columns={columns} data={categories} />
    </div>
  )
}
