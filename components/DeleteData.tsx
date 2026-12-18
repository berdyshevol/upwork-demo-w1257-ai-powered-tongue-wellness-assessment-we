'use client';
import { deleteMyData } from '@/app/actions';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog';

export function DeleteData({ from }: { from: 'site' | 'embed' }) {
  return (
    <Dialog>
      <DialogTrigger className="btn-ghost w-full border-red-300 text-red-700 hover:bg-red-50 sm:w-auto">Delete my data</DialogTrigger>
      <DialogContent>
        <DialogTitle>Delete your data?</DialogTitle>
        <DialogDescription>
          This removes your report and email/consent record from this browser. Your photo was never stored, so there is nothing else to delete.
        </DialogDescription>
        <form action={deleteMyData} className="mt-5 flex justify-end gap-3">
          <input type="hidden" name="from" value={from} />
          <DialogClose type="button" className="btn-ghost">Cancel</DialogClose>
          <button className="btn bg-red-700 hover:bg-red-800">Yes, delete everything</button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
