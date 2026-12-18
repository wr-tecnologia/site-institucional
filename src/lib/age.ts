/**
 * Full years between an ISO birth date (YYYY-MM-DD) and `date`, in local time.
 * The year is decremented when the birthday has not happened yet in `date`'s year.
 */
export function ageOn(birthDate: string, date: Date): number {
  const [year, month, day] = birthDate.split('-').map(Number) as [number, number, number]
  let age = date.getFullYear() - year
  const monthDiff = date.getMonth() + 1 - month
  if (monthDiff < 0 || (monthDiff === 0 && date.getDate() < day)) age--
  return age
}
