<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class RemoveUserCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'user:remove {email : The email of the user to remove}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Remove a user from the database by their email address';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $email = $this->argument('email');
        $user = User::where('email', $email)->first();

        if (! $user) {
            $this->error("User with email {$email} not found.");
            return 1;
        }

        if ($this->confirm("Are you sure you want to delete user: {$user->name} ({$user->email})?")) {
            $user->delete();
            $this->info("User deleted successfully.");
            return 0;
        }

        $this->warn("Operation cancelled.");
        return 0;
    }
}
