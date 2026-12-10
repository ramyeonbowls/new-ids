<?php

namespace Database\Seeders;

use App\Models\GeneralMaster\UserMaster\WebMenu;
use Illuminate\Database\Seeder;

class WebMenuSeeder extends Seeder
{
    public function run(): void
    {
        $path = database_path('seeders/data/web_menu.txt');

        if (! is_readable($path)) {
            $this->command->warn("Web menu source not found: {$path}");

            return;
        }

        $inserted = 0;
        $skipped = 0;
        $hiddenMenuIds = [];

        $handle = fopen($path, 'rb');
        if ($handle === false) {
            $this->command->warn("Unable to read web menu source: {$path}");

            return;
        }

        while (($line = fgets($handle)) !== false) {
            $line = trim($line);
            if ($line === '' || str_starts_with($line, 'MENUID|') || str_starts_with($line, '------+')) {
                continue;
            }

            $parts = array_map('trim', explode('|', $line));
            if (! isset($parts[0]) || ! ctype_digit($parts[0])) {
                continue;
            }

            $status = strtoupper($parts[12] ?? '');
            if ($status !== 'SHOW') {
                $skipped++;
                $hiddenMenuIds[] = (int) $parts[0];

                continue;
            }

            $menuId = (int) $parts[0];
            $previd = ctype_digit($parts[1] ?? '') ? (int) $parts[1] : null;
            $level = ctype_digit($parts[2] ?? '') ? (int) $parts[2] : null;
            $menuSeq = ctype_digit($parts[6] ?? '') ? (int) $parts[6] : null;

            WebMenu::updateOrCreate(
                ['menuid' => $menuId],
                [
                    'previd' => $previd,
                    'level' => $level,
                    'menu' => $parts[3] !== '' ? $parts[3] : null,
                    'mlink' => $parts[4] !== '' ? $parts[4] : null,
                    'menufn' => $parts[5] !== '' ? $parts[5] : null,
                    'menuseq' => $menuSeq,
                    'menupd' => $parts[7] !== '' ? $parts[7] : null,
                    'sts' => $status,
                    'tcode' => $parts[13] ?? '',
                ],
            );

            $inserted++;
        }

        fclose($handle);

        if ($hiddenMenuIds !== []) {
            WebMenu::whereIn('menuid', array_unique($hiddenMenuIds))->delete();
        }

        $this->command->info("Web menu seeding complete: {$inserted} SHOW menus inserted/updated, {$skipped} HIDE menus skipped.");
    }
}
