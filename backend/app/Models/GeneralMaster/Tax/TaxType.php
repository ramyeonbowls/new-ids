<?php

namespace App\Models\GeneralMaster\Tax;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TaxType extends Model
{
    use HasUuids;

    protected $table = 'gm_tipe_pajak';

    protected $fillable = ['gmp_kode', 'gmp_desc', 'gmp_flag_use', 'gmp_flag_group_sls', 'gmp_flag_group_cndn', 'gmp_flag_group_sample', 'gmp_flag_exclude_ppn', 'created_by', 'updated_by'];

    public function details(): HasMany
    {
        return $this->hasMany(TaxTypeDetail::class, 'gmpd_kode', 'gmp_kode')->orderBy('gmpd_seq_no');
    }
}
