-- AlterTable
ALTER TABLE "tasks" ADD COLUMN     "status_changed_at" TIMESTAMPTZ(6),
ADD COLUMN     "status_changed_by" TEXT;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_status_changed_by_fkey" FOREIGN KEY ("status_changed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
