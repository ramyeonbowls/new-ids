<?php

namespace App\Models\GeneralMaster\Tax;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class TaxTypeDetail extends Model
{
    use HasUuids;

    protected $table = 'gm_tipe_pajak_d';

    protected $fillable = ['gmpd_kode', 'gmpd_seq_no', 'gmpd_prefix', 'gmpd_amt_to', 'gmpd_amt_from', 'created_by', 'updated_by'];
}
